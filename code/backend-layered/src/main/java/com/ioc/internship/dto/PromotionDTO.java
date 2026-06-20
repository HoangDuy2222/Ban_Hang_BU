package com.ioc.internship.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class PromotionDTO {
    private Long idPromotion;
    private String name;
    private String image;
    private String description;
    private BigDecimal promotionValue;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private Integer status;
    private Integer activeProductsCount; // Optional: count of products currently using this promotion
    private java.util.List<Long> productIds;

    // Getters and Setters
    public Long getIdPromotion() { return idPromotion; }
    public void setIdPromotion(Long idPromotion) { this.idPromotion = idPromotion; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public BigDecimal getPromotionValue() { return promotionValue; }
    public void setPromotionValue(BigDecimal promotionValue) { this.promotionValue = promotionValue; }

    public LocalDateTime getStartDate() { return startDate; }
    public void setStartDate(LocalDateTime startDate) { this.startDate = startDate; }

    public LocalDateTime getEndDate() { return endDate; }
    public void setEndDate(LocalDateTime endDate) { this.endDate = endDate; }

    public Integer getStatus() { return status; }
    public void setStatus(Integer status) { this.status = status; }

    public Integer getActiveProductsCount() { return activeProductsCount; }
    public void setActiveProductsCount(Integer activeProductsCount) { this.activeProductsCount = activeProductsCount; }

    public java.util.List<Long> getProductIds() { return productIds; }
    public void setProductIds(java.util.List<Long> productIds) { this.productIds = productIds; }
}
