package com.ioc.internship.dto.inventory;

import java.math.BigDecimal;

public class BulkImportItemDTO {
    private Long productId;
    private Integer quantity;
    private BigDecimal importPrice;
    private BigDecimal sellingPrice;
    private String note;

    public Long getProductId() { return productId; }
    public void setProductId(Long productId) { this.productId = productId; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public BigDecimal getImportPrice() { return importPrice; }
    public void setImportPrice(BigDecimal importPrice) { this.importPrice = importPrice; }

    public BigDecimal getSellingPrice() { return sellingPrice; }
    public void setSellingPrice(BigDecimal sellingPrice) { this.sellingPrice = sellingPrice; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
}
