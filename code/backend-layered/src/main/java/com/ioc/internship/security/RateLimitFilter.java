package com.ioc.internship.security;

import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimitFilter implements Filter {

    private static final Logger log = LoggerFactory.getLogger(RateLimitFilter.class);
    
    // IP -> List of request timestamps in milliseconds
    private final ConcurrentHashMap<String, List<Long>> requestTracker = new ConcurrentHashMap<>();
    
    private static final int MAX_REQUESTS_PER_MINUTE = 30;
    private static final long ONE_MINUTE_MS = 60000L;

    @Override
    public void init(FilterConfig filterConfig) throws ServletException {
        // Init if needed
    }

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        
        if (request instanceof HttpServletRequest && response instanceof HttpServletResponse) {
            HttpServletRequest httpRequest = (HttpServletRequest) request;
            HttpServletResponse httpResponse = (HttpServletResponse) response;

            String path = httpRequest.getRequestURI();
            
            // Only apply rate limiting to customer/guest chat endpoints
            // Exclude staff endpoints from rate limiting as they require high-frequency polling
            if (path.startsWith("/api/v1/chat") && !path.startsWith("/api/v1/chat/staff")) {
                String ipAddress = getClientIp(httpRequest);
                long now = System.currentTimeMillis();

                // Get or create timestamp list for this IP
                List<Long> timestamps = requestTracker.computeIfAbsent(ipAddress, k -> Collections.synchronizedList(new ArrayList<>()));

                synchronized (timestamps) {
                    // Remove timestamps older than 1 minute
                    timestamps.removeIf(time -> (now - time) > ONE_MINUTE_MS);

                    if (timestamps.size() >= MAX_REQUESTS_PER_MINUTE) {
                        log.warn("Rate limit exceeded for IP: {} on path: {}. Current request count in last minute: {}", ipAddress, path, timestamps.size());
                        
                        httpResponse.setStatus(429); // Too Many Requests
                        httpResponse.setContentType("application/json;charset=UTF-8");
                        httpResponse.getWriter().write("{\"success\":false,\"message\":\"Bạn đã gửi quá nhiều yêu cầu. Vui lòng thử lại sau 1 phút.\",\"errorCode\":\"TOO_MANY_REQUESTS\"}");
                        return;
                    }

                    // Record current request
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
        String xfHeader = request.getHeader("X-Forwarded-For");
        if (xfHeader == null || xfHeader.isEmpty()) {
            return request.getRemoteAddr();
        }
        return xfHeader.split(",")[0].trim();
    }
}
