package com.ioc.internship.dto.inventory;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class RecentTransactionDTO {
    private String productName;
    private LocalDateTime transactionDate;
    private BigDecimal totalValue;
    private Integer quantity;
    
    // For import:
    private Long id;
    private String note;
    private Integer itemCount;
    private String importerName;
    
    // For export:
    private String orderCode;
    private Integer orderStatus;        // 1:Pending 2:Processing 3:Shipping 4:Completed 5:Cancelled
    private String orderStatusLabel;
    private String customerName;
    private String sku;
    private java.math.BigDecimal unitPrice;
    // Delivery info
    private String deliveryName;
    private String deliveryPhone;
    private String deliveryEmail;
    private String deliveryAddress;
    // Order financials
    private java.math.BigDecimal subtotal;
    private java.math.BigDecimal discountPrice;
    private String orderNote;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }

    public Integer getItemCount() { return itemCount; }
    public void setItemCount(Integer itemCount) { this.itemCount = itemCount; }

    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }

    public LocalDateTime getTransactionDate() { return transactionDate; }
    public void setTransactionDate(LocalDateTime transactionDate) { this.transactionDate = transactionDate; }

    public BigDecimal getTotalValue() { return totalValue; }
    public void setTotalValue(BigDecimal totalValue) { this.totalValue = totalValue; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public String getImporterName() { return importerName; }
    public void setImporterName(String importerName) { this.importerName = importerName; }

    public String getOrderCode() { return orderCode; }
    public void setOrderCode(String orderCode) { this.orderCode = orderCode; }

    public Integer getOrderStatus() { return orderStatus; }
    public void setOrderStatus(Integer orderStatus) { this.orderStatus = orderStatus; }

    public String getOrderStatusLabel() { return orderStatusLabel; }
    public void setOrderStatusLabel(String orderStatusLabel) { this.orderStatusLabel = orderStatusLabel; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }

    public java.math.BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(java.math.BigDecimal unitPrice) { this.unitPrice = unitPrice; }

    private String transactionType;
    public String getTransactionType() { return transactionType; }
    public void setTransactionType(String transactionType) { this.transactionType = transactionType; }

    public String getDeliveryName() { return deliveryName; }
    public void setDeliveryName(String deliveryName) { this.deliveryName = deliveryName; }

    public String getDeliveryPhone() { return deliveryPhone; }
    public void setDeliveryPhone(String deliveryPhone) { this.deliveryPhone = deliveryPhone; }

    public String getDeliveryEmail() { return deliveryEmail; }
    public void setDeliveryEmail(String deliveryEmail) { this.deliveryEmail = deliveryEmail; }

    public String getDeliveryAddress() { return deliveryAddress; }
    public void setDeliveryAddress(String deliveryAddress) { this.deliveryAddress = deliveryAddress; }

    public java.math.BigDecimal getSubtotal() { return subtotal; }
    public void setSubtotal(java.math.BigDecimal subtotal) { this.subtotal = subtotal; }

    public java.math.BigDecimal getDiscountPrice() { return discountPrice; }
    public void setDiscountPrice(java.math.BigDecimal discountPrice) { this.discountPrice = discountPrice; }

    public String getOrderNote() { return orderNote; }
    public void setOrderNote(String orderNote) { this.orderNote = orderNote; }
}
