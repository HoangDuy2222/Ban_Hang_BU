package com.ioc.internship.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ioc.internship.common.constants.ErrorCodes;
import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimitFilter implements Filter {

    private static final Logger log = LoggerFactory.getLogger(RateLimitFilter.class);

    private final ConcurrentHashMap<String, List<Long>> requestTracker = new ConcurrentHashMap<>();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${app.rate-limit.max-requests-per-minute:30}")
    private int maxRequestsPerWindow;

    @Value("${app.rate-limit.window-ms:60000}")
    private long windowMs;

    @Override
    public void init(FilterConfig filterConfig) throws ServletException {
        // Init if needed
    }

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {

        if (request instanceof HttpServletRequest httpRequest && response instanceof HttpServletResponse httpResponse) {
            if (httpRequest.getDispatcherType() != DispatcherType.REQUEST) {
                chain.doFilter(request, response);
                return;
            }

            String path = httpRequest.getRequestURI();

            if (path.startsWith(SystemConstants.API_CHAT_BASE)
                    && !path.startsWith(SystemConstants.API_CHAT_STAFF_PREFIX)) {
                String ipAddress = getClientIp(httpRequest);
                long now = System.currentTimeMillis();

                List<Long> timestamps = requestTracker.computeIfAbsent(
                        ipAddress, k -> Collections.synchronizedList(new ArrayList<>()));

                synchronized (timestamps) {
                    timestamps.removeIf(time -> (now - time) > windowMs);

                    if (timestamps.size() >= maxRequestsPerWindow) {
                        log.warn(TextBundle.getText("log.rate.limit.exceeded"), ipAddress, path, timestamps.size());

                        httpResponse.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
                        httpResponse.setContentType(SystemConstants.CONTENT_TYPE_JSON_UTF8);

                        Map<String, Object> body = new LinkedHashMap<>();
                        body.put(SystemConstants.KEY_SUCCESS, false);
                        body.put(SystemConstants.KEY_MESSAGE, TextBundle.getText("err.rate.limit.exceeded"));
                        body.put(SystemConstants.KEY_ERROR_CODE, ErrorCodes.TOO_MANY_REQUESTS);
                        httpResponse.getWriter().write(objectMapper.writeValueAsString(body));
                        return;
                    }

                    timestamps.add(now);
                }
            }
        }

        chain.doFilter(request, response);
    }

    @Override
    public void destroy() {
        requestTracker.clear();
    }

    private String getClientIp(HttpServletRequest request) {
        String xfHeader = request.getHeader(SystemConstants.HEADER_X_FORWARDED_FOR);
        if (xfHeader == null || xfHeader.isEmpty()) {
            return request.getRemoteAddr();
        }
        return xfHeader.split(",")[0].trim();
    }
}
