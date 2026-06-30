package com.ioc.internship.dto.inventory;

import java.math.BigDecimal;

public class ReceiptDetailItemDTO {
    private String productName;
    private String sku;
    private Integer quantity;
    private BigDecimal price;
    private BigDecimal totalValue;
    private String note;

    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }

    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public BigDecimal getTotalValue() { return totalValue; }
    public void setTotalValue(BigDecimal totalValue) { this.totalValue = totalValue; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
}
