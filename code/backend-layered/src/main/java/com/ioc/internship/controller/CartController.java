package com.ioc.internship.controller;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.dto.AddToCartRequest;
import com.ioc.internship.dto.CartDto;
import com.ioc.internship.dto.UpdateCartItemRequest;
import com.ioc.internship.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping(SystemConstants.CART_API_BASE)
public class CartController {

    @Autowired
    private CartService cartService;

    @GetMapping
    public ResponseEntity<CartDto> getCart() {
        String username = getUsernameFromContext();
        CartDto cartDto = cartService.getCartByUsername(username);
        return ResponseEntity.ok(cartDto);
    }

    @PostMapping(SystemConstants.CART_API_ADD)
    public ResponseEntity<?> addToCart(@RequestBody AddToCartRequest request) {
        try {
            String username = getUsernameFromContext();
            cartService.addToCart(username, request);
            return ResponseEntity.ok(Map.of(SystemConstants.KEY_MESSAGE, TextBundle.getText("msg.cart.add.success")));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PutMapping(SystemConstants.CART_API_ITEM)
    public ResponseEntity<?> updateCartItem(@PathVariable Long itemId, @RequestBody UpdateCartItemRequest request) {
        try {
            String username = getUsernameFromContext();
            cartService.updateCartItem(username, itemId, request.getQuantity());
            return ResponseEntity.ok(Map.of(SystemConstants.KEY_MESSAGE, TextBundle.getText("msg.cart.update.success")));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @DeleteMapping(SystemConstants.CART_API_ITEM)
    public ResponseEntity<?> removeCartItem(@PathVariable Long itemId) {
        try {
            String username = getUsernameFromContext();
            cartService.removeCartItem(username, itemId);
            return ResponseEntity.ok(Map.of(SystemConstants.KEY_MESSAGE, TextBundle.getText("msg.cart.remove.success")));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @DeleteMapping(SystemConstants.CART_API_CLEAR)
    public ResponseEntity<?> clearCart() {
        try {
            String username = getUsernameFromContext();
            cartService.clearCart(username);
            return ResponseEntity.ok(Map.of(SystemConstants.KEY_MESSAGE, TextBundle.getText("msg.cart.clear.success")));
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
