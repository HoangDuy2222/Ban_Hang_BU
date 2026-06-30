package com.ioc.internship.service;

import com.ioc.internship.dto.CheckoutRequest;
import com.ioc.internship.dto.OrderDto;

import java.util.List;

public interface OrderService {
    OrderDto checkout(String username, CheckoutRequest request);
    List<OrderDto> getOrdersByUser(String username);
    OrderDto cancelOrder(String username, Long orderId);
    
    // Admin methods
    com.ioc.internship.dto.AdminOrderOverviewDTO getAdminOverviewStats();
    org.springframework.data.domain.Page<OrderDto> getAdminOrders(int page, int pageSize, Integer status, String keyword, String startDate, String endDate);
    OrderDto updateOrderStatus(Long orderId, Integer status);
    OrderDto adminCancelOrder(Long orderId);
    OrderDto getOrderById(Long orderId);
}
