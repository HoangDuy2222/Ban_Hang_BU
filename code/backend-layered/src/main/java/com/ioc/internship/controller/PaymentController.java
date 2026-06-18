package com.ioc.internship.controller;

import com.ioc.internship.entity.Order;
import com.ioc.internship.repository.OrderRepository;
import com.ioc.internship.service.VNPayService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/payment")
@CrossOrigin(origins = "*", maxAge = 3600)
public class PaymentController {

    @Autowired
    private VNPayService vnPayService;

    @Autowired
    private OrderRepository orderRepository;

    @GetMapping("/create_payment")
    public ResponseEntity<?> createPayment(
            @RequestParam("orderId") Long orderId,
            HttpServletRequest request) {

        System.out.println("createPayment called with orderId: " + orderId);
        Optional<Order> orderOpt = orderRepository.findById(orderId);
        if (orderOpt.isEmpty()) {
            System.out.println("Order not found: " + orderId);
            return ResponseEntity.badRequest().body("Order not found");
        }

        Order order = orderOpt.get();
        long amountVal = order.getTotalPrice().longValue();
        String amount = String.valueOf(amountVal);
        System.out.println("Amount: " + amount);

        String orderInfo = "Thanh toan don hang " + orderId;
        String paymentUrl = vnPayService.createPaymentUrl(orderId, amount, orderInfo, request);
        System.out.println("Payment URL: " + paymentUrl);

        Map<String, String> response = new HashMap<>();
        response.put("paymentUrl", paymentUrl);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/vnpay_return")
    public void paymentReturn(HttpServletRequest request, jakarta.servlet.http.HttpServletResponse response) throws java.io.IOException {
        int paymentStatus = vnPayService.orderReturn(request);
        String orderIdStr = request.getParameter("vnp_TxnRef");

        String redirectUrl = "http://localhost:3000/checkout";

        if (paymentStatus == 1) {
            // Success
            if (orderIdStr != null) {
                Long orderId = Long.parseLong(orderIdStr);
                Optional<Order> orderOpt = orderRepository.findById(orderId);
                if (orderOpt.isPresent()) {
                    Order order = orderOpt.get();
                    order.setStatus(2); // Processing
                    order.setStatusDate(LocalDateTime.now());
                    orderRepository.save(order);
                }
            }
            redirectUrl += "?vnpay_status=success&orderId=" + orderIdStr;
        } else {
            redirectUrl += "?vnpay_status=failed";
        }

        response.sendRedirect(redirectUrl);
    }
}
