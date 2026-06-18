package com.ioc.internship.service;

import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;

public interface VNPayService {
    String createPaymentUrl(Long orderId, String amount, String orderInfo, HttpServletRequest request);
    int orderReturn(HttpServletRequest request);
}
