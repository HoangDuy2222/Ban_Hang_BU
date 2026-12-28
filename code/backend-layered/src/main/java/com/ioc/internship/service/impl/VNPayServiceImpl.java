package com.ioc.internship.service.impl;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.config.VNPayConfig;
import com.ioc.internship.service.VNPayService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.*;

@Service
public class VNPayServiceImpl implements VNPayService {

    @Value("${vnpay.tmnCode}")
    private String vnpTmnCode;

    @Value("${vnpay.hashSecret}")
    private String vnpHashSecret;

    @Value("${vnpay.payUrl}")
    private String vnpPayUrl;

    @Value("${vnpay.returnUrl}")
    private String vnpReturnUrl;

    @Value("${vnpay.version}")
    private String vnpVersion;

    @Value("${vnpay.command}")
    private String vnpCommand;

    @Value("${vnpay.currCode:VND}")
    private String vnpCurrCode;

    @Value("${vnpay.orderType:other}")
    private String vnpOrderType;

    @Value("${vnpay.locale:vn}")
    private String vnpLocale;

    @Value("${vnpay.timezone:Etc/GMT+7}")
    private String vnpTimezone;

    @Value("${vnpay.expireMinutes:15}")
    private int vnpExpireMinutes;

    @Override
    public String createPaymentUrl(Long orderId, String amountStr, String orderInfo, HttpServletRequest request) {
        String vnpTxnRef = String.valueOf(orderId);
        long amount = Long.parseLong(amountStr) * SystemConstants.VNP_AMOUNT_MULTIPLIER;

        Map<String, String> vnpParams = new HashMap<>();
        vnpParams.put(SystemConstants.VNP_PARAM_VERSION, vnpVersion);
        vnpParams.put(SystemConstants.VNP_PARAM_COMMAND, vnpCommand);
        vnpParams.put(SystemConstants.VNP_PARAM_TMN_CODE, vnpTmnCode);
        vnpParams.put(SystemConstants.VNP_PARAM_AMOUNT, String.valueOf(amount));
        vnpParams.put(SystemConstants.VNP_PARAM_CURR_CODE, vnpCurrCode);
        vnpParams.put(SystemConstants.VNP_PARAM_TXN_REF, vnpTxnRef);
        vnpParams.put(SystemConstants.VNP_PARAM_ORDER_INFO, orderInfo);
        vnpParams.put(SystemConstants.VNP_PARAM_ORDER_TYPE, vnpOrderType);
        vnpParams.put(SystemConstants.VNP_PARAM_LOCALE, vnpLocale);
        vnpParams.put(SystemConstants.VNP_PARAM_RETURN_URL, vnpReturnUrl);

        String vnpIpAddr = request.getRemoteAddr();
        if (vnpIpAddr == null || vnpIpAddr.isEmpty()) {
            vnpIpAddr = SystemConstants.VNP_DEFAULT_IP;
        }
        vnpParams.put(SystemConstants.VNP_PARAM_IP_ADDR, vnpIpAddr);

        Calendar cld = Calendar.getInstance(TimeZone.getTimeZone(vnpTimezone));
        SimpleDateFormat formatter = new SimpleDateFormat(SystemConstants.VNP_DATE_FORMAT);
        String vnpCreateDate = formatter.format(cld.getTime());
        vnpParams.put(SystemConstants.VNP_PARAM_CREATE_DATE, vnpCreateDate);

        cld.add(Calendar.MINUTE, vnpExpireMinutes);
        String vnpExpireDate = formatter.format(cld.getTime());
        vnpParams.put(SystemConstants.VNP_PARAM_EXPIRE_DATE, vnpExpireDate);

        List<String> fieldNames = new ArrayList<>(vnpParams.keySet());
        Collections.sort(fieldNames);
        StringBuilder hashData = new StringBuilder();
        StringBuilder query = new StringBuilder();
        Iterator<String> itr = fieldNames.iterator();
        while (itr.hasNext()) {
            String fieldName = itr.next();
            String fieldValue = vnpParams.get(fieldName);
            if (fieldValue != null && !fieldValue.isEmpty()) {
                hashData.append(fieldName)
                        .append('=')
                        .append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII));
                query.append(URLEncoder.encode(fieldName, StandardCharsets.US_ASCII))
                        .append('=')
                        .append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII));
                if (itr.hasNext()) {
                    query.append('&');
                    hashData.append('&');
                }
            }
        }
        String queryUrl = query.toString();
        String vnpSecureHash = VNPayConfig.hmacSHA512(vnpHashSecret, hashData.toString());
        queryUrl += "&" + SystemConstants.VNP_PARAM_SECURE_HASH + "=" + vnpSecureHash;

        return vnpPayUrl + "?" + queryUrl;
    }

    @Override
    public int orderReturn(HttpServletRequest request) {
        Map<String, String> fields = new HashMap<>();
        for (Enumeration<String> params = request.getParameterNames(); params.hasMoreElements();) {
            String fieldName = params.nextElement();
            String fieldValue = request.getParameter(fieldName);
            if (fieldValue != null && !fieldValue.isEmpty()) {
                fields.put(fieldName, fieldValue);
            }
        }

        String vnpSecureHash = request.getParameter(SystemConstants.VNP_PARAM_SECURE_HASH);
        fields.remove(SystemConstants.VNP_PARAM_SECURE_HASH_TYPE);
        fields.remove(SystemConstants.VNP_PARAM_SECURE_HASH);

        List<String> fieldNames = new ArrayList<>(fields.keySet());
        Collections.sort(fieldNames);
        StringBuilder hashData = new StringBuilder();
        Iterator<String> itr = fieldNames.iterator();
        while (itr.hasNext()) {
            String fieldName = itr.next();
            String fieldValue = fields.get(fieldName);
            if (fieldValue != null && !fieldValue.isEmpty()) {
                hashData.append(fieldName)
                        .append('=')
                        .append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII));
                if (itr.hasNext()) {
                    hashData.append('&');
                }
            }
        }

        String signValue = VNPayConfig.hmacSHA512(vnpHashSecret, hashData.toString());
        if (signValue.equals(vnpSecureHash)) {
            if (SystemConstants.VNP_SUCCESS_CODE.equals(request.getParameter(SystemConstants.VNP_PARAM_TRANSACTION_STATUS))) {
                return SystemConstants.VNP_PAYMENT_SUCCESS;
            } else {
                return SystemConstants.VNP_PAYMENT_FAILED;
            }
        } else {
            return SystemConstants.VNP_PAYMENT_INVALID_SIGNATURE;
        }
    }
}
