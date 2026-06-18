package com.ioc.internship.dto;

import java.math.BigDecimal;

public class CartItemDto {
    private Long idCartItem;
    private Long productId;
    private String productName;
    private String productSku;
    private String productImage;
    private BigDecimal price;
    private BigDecimal promotionPrice;
    private Integer quantity;
    private BigDecimal itemTotal;
    private Boolean isWholesale;
    private String productSlug;
    private Integer productQuantity;
    
    // Constructors
    public CartItemDto() {}

    public CartItemDto(Long idCartItem, Long productId, String productName, String productSku, String productImage, BigDecimal price, BigDecimal promotionPrice, Integer quantity, BigDecimal itemTotal, Boolean isWholesale, String productSlug, Integer productQuantity) {
        this.idCartItem = idCartItem;
        this.productId = productId;
        this.productName = productName;
        this.productSku = productSku;
        this.productImage = productImage;
        this.price = price;
        this.promotionPrice = promotionPrice;
        this.quantity = quantity;
        this.itemTotal = itemTotal;
        this.isWholesale = isWholesale;
        this.productSlug = productSlug;
        this.productQuantity = productQuantity;
    }

    // Getters and Setters
    public Long getIdCartItem() { return idCartItem; }
    public void setIdCartItem(Long idCartItem) { this.idCartItem = idCartItem; }

    public Long getProductId() { return productId; }
    public void setProductId(Long productId) { this.productId = productId; }

    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }

    public String getProductSku() { return productSku; }
    public void setProductSku(String productSku) { this.productSku = productSku; }

    public String getProductImage() { return productImage; }
    public void setProductImage(String productImage) { this.productImage = productImage; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public BigDecimal getPromotionPrice() { return promotionPrice; }
    public void setPromotionPrice(BigDecimal promotionPrice) { this.promotionPrice = promotionPrice; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public BigDecimal getItemTotal() { return itemTotal; }
    public void setItemTotal(BigDecimal itemTotal) { this.itemTotal = itemTotal; }

    public Boolean getIsWholesale() { return isWholesale; }
    public void setIsWholesale(Boolean isWholesale) { this.isWholesale = isWholesale; }

    public String getProductSlug() { return productSlug; }
    public void setProductSlug(String productSlug) { this.productSlug = productSlug; }

    public Integer getProductQuantity() { return productQuantity; }
    public void setProductQuantity(Integer productQuantity) { this.productQuantity = productQuantity; }
}
