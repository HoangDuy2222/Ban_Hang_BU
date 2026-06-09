package com.ioc.internship.dto;

import java.math.BigDecimal;
import java.util.List;

public class CartDto {
    private Long idCart;
    private List<CartItemDto> items;
    private BigDecimal subTotal;
    private BigDecimal discountAmount;
    private BigDecimal totalAmount;

    public CartDto() {}

    public CartDto(Long idCart, List<CartItemDto> items, BigDecimal subTotal, BigDecimal discountAmount, BigDecimal totalAmount) {
        this.idCart = idCart;
        this.items = items;
        this.subTotal = subTotal;
        this.discountAmount = discountAmount;
        this.totalAmount = totalAmount;
    }

    public Long getIdCart() { return idCart; }
    public void setIdCart(Long idCart) { this.idCart = idCart; }

    public List<CartItemDto> getItems() { return items; }
    public void setItems(List<CartItemDto> items) { this.items = items; }

    public BigDecimal getSubTotal() { return subTotal; }
    public void setSubTotal(BigDecimal subTotal) { this.subTotal = subTotal; }

    public BigDecimal getDiscountAmount() { return discountAmount; }
    public void setDiscountAmount(BigDecimal discountAmount) { this.discountAmount = discountAmount; }

    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
}
