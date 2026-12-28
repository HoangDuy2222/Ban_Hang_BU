package com.ioc.internship.controller;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.dto.CheckoutRequest;
import com.ioc.internship.dto.OrderDto;
import com.ioc.internship.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping(SystemConstants.API_ORDERS_BASE)
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping("/checkout")
    public ResponseEntity<?> checkout(@Valid @RequestBody CheckoutRequest request) {
        try {
            String username = getUsernameFromContext();
            OrderDto orderDto = orderService.checkout(username, request);
            return ResponseEntity.ok(orderDto);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<?> getOrders() {
        try {
            String username = getUsernameFromContext();
            List<OrderDto> orders = orderService.getOrdersByUser(username);
            return ResponseEntity.ok(orders);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<?> cancelOrder(@PathVariable("id") Long id) {
        try {
            String username = getUsernameFromContext();
            OrderDto orderDto = orderService.cancelOrder(username, id);
            return ResponseEntity.ok(orderDto);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    private String getUsernameFromContext() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || SystemConstants.ANONYMOUS_USER.equals(authentication.getPrincipal())) {
            throw new RuntimeException(TextBundle.getText("err.not.logged.in"));
        }
        return authentication.getName();
    }
}
