package com.ioc.internship.service;

import com.ioc.internship.dto.AddToCartRequest;
import com.ioc.internship.dto.CartDto;

public interface CartService {
    CartDto getCartByUsername(String username);
    void addToCart(String username, AddToCartRequest request);
    void updateCartItem(String username, Long cartItemId, int quantity);
    void removeCartItem(String username, Long cartItemId);
    void clearCart(String username);
}
