package com.ioc.internship.controller;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.entity.Order;
import com.ioc.internship.repository.OrderRepository;
import com.ioc.internship.service.VNPayService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping(SystemConstants.API_PAYMENT_BASE)
public class PaymentController {

    private static final Logger log = LoggerFactory.getLogger(PaymentController.class);

    @Value("${app.frontend.url}")
    private String frontendUrl;

    @Value("${app.frontend.checkout-path:/checkout}")
    private String checkoutPath;

    @Autowired
    private VNPayService vnPayService;

    @Autowired
    private OrderRepository orderRepository;

    @GetMapping("/create_payment")
    public ResponseEntity<?> createPayment(
            @RequestParam("orderId") Long orderId,
            HttpServletRequest request) {

        log.info(TextBundle.getText("log.payment.create"), orderId);
        Optional<Order> orderOpt = orderRepository.findById(orderId);
        if (orderOpt.isEmpty()) {
            log.warn(TextBundle.getText("log.payment.order.not.found"), orderId);
            return ResponseEntity.badRequest().body(Map.of(
                    SystemConstants.KEY_MESSAGE, TextBundle.getText("err.order.not.found")
            ));
        }

        Order order = orderOpt.get();
        String amount = String.valueOf(order.getTotalPrice().longValue());
        String orderInfo = TextBundle.format("msg.payment.order.info", String.valueOf(orderId));
        String paymentUrl = vnPayService.createPaymentUrl(orderId, amount, orderInfo, request);
        log.info(TextBundle.getText("log.payment.url.created"), orderId, paymentUrl);

        Map<String, String> response = new HashMap<>();
        response.put(SystemConstants.KEY_PAYMENT_URL, paymentUrl);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/vnpay_return")
    public void paymentReturn(HttpServletRequest request, HttpServletResponse response) throws IOException {
        int paymentStatus = vnPayService.orderReturn(request);
        String orderIdStr = request.getParameter(SystemConstants.VNP_PARAM_TXN_REF);

        String baseFrontendUrl = frontendUrl.endsWith("/")
                ? frontendUrl.substring(0, frontendUrl.length() - 1)
                : frontendUrl;
        String normalizedPath = checkoutPath.startsWith("/") ? checkoutPath : "/" + checkoutPath;
        String redirectUrl = baseFrontendUrl + normalizedPath;

        if (paymentStatus == SystemConstants.VNP_PAYMENT_SUCCESS) {
            if (orderIdStr != null) {
                Long orderId = Long.parseLong(orderIdStr);
                Optional<Order> orderOpt = orderRepository.findById(orderId);
                if (orderOpt.isPresent()) {
                    Order order = orderOpt.get();
                    order.setStatus(SystemConstants.ORDER_STATUS_PROCESSING);
                    order.setStatusDate(LocalDateTime.now());
                    orderRepository.save(order);
                }
            }
            redirectUrl += SystemConstants.VNP_REDIRECT_SUCCESS_QUERY + orderIdStr;
        } else {
            redirectUrl += SystemConstants.VNP_REDIRECT_FAILED_QUERY;
        }

        response.sendRedirect(redirectUrl);
    }
}
