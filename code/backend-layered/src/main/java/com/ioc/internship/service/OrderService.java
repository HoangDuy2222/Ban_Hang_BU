package com.ioc.internship.service;

import com.ioc.internship.dto.CheckoutRequest;
import com.ioc.internship.dto.OrderDto;

import java.util.List;

public interface OrderService {
    OrderDto checkout(String username, CheckoutRequest request);
    List<OrderDto> getOrdersByUser(String username);
    OrderDto cancelOrder(String username, Long orderId);
}
