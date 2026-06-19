package com.ioc.internship.dto.inventory;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class InventoryProductDTO {
    private Long productId;
    private String name;
    private String sku;
    private Integer stockQuantity;
    private Long soldQuantity;
    private LocalDateTime lastUpdated;

    public Long getProductId() { return productId; }
    public void setProductId(Long productId) { this.productId = productId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }

    public Integer getStockQuantity() { return stockQuantity; }
    public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }

    public Long getSoldQuantity() { return soldQuantity; }
    public void setSoldQuantity(Long soldQuantity) { this.soldQuantity = soldQuantity; }

    public LocalDateTime getLastUpdated() { return lastUpdated; }
    public void setLastUpdated(LocalDateTime lastUpdated) { this.lastUpdated = lastUpdated; }
}
