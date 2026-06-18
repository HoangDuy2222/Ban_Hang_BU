package com.ioc.internship.service.impl;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.dto.AddToCartRequest;
import com.ioc.internship.dto.CartDto;
import com.ioc.internship.dto.CartItemDto;
import com.ioc.internship.entity.Cart;
import com.ioc.internship.entity.CartItem;
import com.ioc.internship.entity.Product;
import com.ioc.internship.entity.User;
import com.ioc.internship.repository.CartItemRepository;
import com.ioc.internship.repository.CartRepository;
import com.ioc.internship.repository.ProductRepository;
import com.ioc.internship.repository.UserRepository;
import com.ioc.internship.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class CartServiceImpl implements CartService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Override
    @Transactional
    public CartDto getCartByUsername(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(SystemConstants.ERR_USER_NOT_FOUND));
        Cart cart = getOrCreateCart(user);
        return mapToDto(cart);
    }

    @Override
    @Transactional
    public void addToCart(String username, AddToCartRequest request) {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException(SystemConstants.ERR_USER_NOT_FOUND));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException(SystemConstants.ERR_PRODUCT_NOT_FOUND));

        Cart cart = getOrCreateCart(user);

        Optional<CartItem> existingItem = cart.getCartItems().stream()
                .filter(item -> item.getProduct().getIdProduct().equals(product.getIdProduct()))
                .findFirst();

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            int newQuantity = item.getQuantity() + request.getQuantity();
            if (newQuantity > product.getQuantity()) {
                newQuantity = product.getQuantity();
            }
            item.setQuantity(newQuantity);
            cartItemRepository.save(item);
        } else {
            CartItem newItem = new CartItem();
            newItem.setCart(cart);
            newItem.setProduct(product);
            int newQuantity = request.getQuantity();
            if (newQuantity > product.getQuantity()) {
                newQuantity = product.getQuantity();
            }
            newItem.setQuantity(newQuantity);
            cartItemRepository.save(newItem);
        }
    }

    @Override
    @Transactional
    public void updateCartItem(String username, Long cartItemId, int quantity) {
        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException(SystemConstants.ERR_CART_ITEM_NOT_FOUND));

        if (!cartItem.getCart().getUser().getEmail().equals(username)) {
            throw new RuntimeException(SystemConstants.ERR_UNAUTHORIZED);
        }

        if (quantity <= 0) {
            cartItemRepository.delete(cartItem);
        } else {
            int newQuantity = quantity;
            if (newQuantity > cartItem.getProduct().getQuantity()) {
                newQuantity = cartItem.getProduct().getQuantity();
            }
            cartItem.setQuantity(newQuantity);
            cartItemRepository.save(cartItem);
        }
    }

    @Override
    @Transactional
    public void removeCartItem(String username, Long cartItemId) {
        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException(SystemConstants.ERR_CART_ITEM_NOT_FOUND));

        if (!cartItem.getCart().getUser().getEmail().equals(username)) {
            throw new RuntimeException(SystemConstants.ERR_UNAUTHORIZED);
        }

        cartItemRepository.delete(cartItem);
    }

    @Override
    @Transactional
    public void clearCart(String username) {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException(SystemConstants.ERR_USER_NOT_FOUND));
        Cart cart = cartRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException(SystemConstants.ERR_CART_NOT_FOUND));

        cartItemRepository.deleteAll(cart.getCartItems());
    }

    private Cart getOrCreateCart(User user) {
        return cartRepository.findByUser(user).orElseGet(() -> {
            Cart newCart = new Cart();
            newCart.setUser(user);
            newCart.setCartItems(new ArrayList<>());
            return cartRepository.save(newCart);
        });
    }

    private CartDto mapToDto(Cart cart) {
        CartDto dto = new CartDto();
        dto.setIdCart(cart.getIdCart());

        List<CartItemDto> itemDtos = new ArrayList<>();
        BigDecimal subTotal = BigDecimal.ZERO;
        BigDecimal discountAmount = BigDecimal.ZERO;

        if (cart.getCartItems() != null) {
            for (CartItem item : cart.getCartItems()) {
                Product product = item.getProduct();
                BigDecimal originalRetailPrice = product.getPrice();
                BigDecimal actualPrice = originalRetailPrice;
                boolean isWholesale = false;

                // Check for wholesale price based on quantity
                if (product.getPriceLists() != null && !product.getPriceLists().isEmpty()) {
                    for (com.ioc.internship.entity.PriceList pl : product.getPriceLists()) {
                        int min = pl.getMinQuantity() != null ? pl.getMinQuantity() : 0;
                        int max = pl.getMaxQuantity() != null ? pl.getMaxQuantity() : Integer.MAX_VALUE;
                        if (item.getQuantity() >= min && item.getQuantity() <= max) {
                            actualPrice = pl.getSellingPrice();
                            isWholesale = true;
                            break;
                        }
                    }
                }

                // Apply active promotion discount if present
                BigDecimal promoValue = product.getActivePromotionValue();
                if (promoValue != null && promoValue.compareTo(BigDecimal.ZERO) > 0) {
                    BigDecimal multiplier = BigDecimal.valueOf(100).subtract(promoValue);
                    actualPrice = actualPrice.multiply(multiplier).divide(BigDecimal.valueOf(100), 2, java.math.RoundingMode.HALF_UP);
                }

                BigDecimal itemTotal = actualPrice.multiply(BigDecimal.valueOf(item.getQuantity()));
                subTotal = subTotal.add(originalRetailPrice.multiply(BigDecimal.valueOf(item.getQuantity())));

                discountAmount = discountAmount.add(
                        originalRetailPrice.subtract(actualPrice).multiply(BigDecimal.valueOf(item.getQuantity()))
                );

                String imageUrl = "";
                if (product.getImages() != null && !product.getImages().isEmpty()) {
                    imageUrl = product.getImages().get(0).getUrlImage();
                }

                String productSlug = product.getName().toLowerCase().replaceAll("[^a-z0-9]+", "-") + "-" + product.getIdProduct();

                CartItemDto itemDto = new CartItemDto(
                        item.getIdCartItem(),
                        product.getIdProduct(),
                        product.getName(),
                        product.getSku(),
                        imageUrl,
                        originalRetailPrice,
                        actualPrice,
                        item.getQuantity(),
                        itemTotal,
                        isWholesale,
                        productSlug,
                        product.getQuantity()
                );
                itemDtos.add(itemDto);
            }
        }

        dto.setItems(itemDtos);
        dto.setSubTotal(subTotal);
        dto.setDiscountAmount(discountAmount);
        dto.setTotalAmount(subTotal.subtract(discountAmount));

        return dto;
    }
}
