package com.ioc.internship.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "inventory_receipt_details")
public class InventoryReceiptDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_receipt_detail")
    private Long idReceiptDetail;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_receipt")
    private InventoryReceipt inventoryReceipt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_product")
    private Product product;

    @Column(name = "quantity", nullable = false)
    private Integer quantity;

    @Column(name = "price", nullable = false)
    private BigDecimal price;

    @Column(name = "total_value", nullable = false)
    private BigDecimal totalValue;

    @Column(name = "note")
    private String note;

    public Long getIdReceiptDetail() { return idReceiptDetail; }
    public void setIdReceiptDetail(Long idReceiptDetail) { this.idReceiptDetail = idReceiptDetail; }

    public InventoryReceipt getInventoryReceipt() { return inventoryReceipt; }
    public void setInventoryReceipt(InventoryReceipt inventoryReceipt) { this.inventoryReceipt = inventoryReceipt; }

    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public BigDecimal getTotalValue() { return totalValue; }
    public void setTotalValue(BigDecimal totalValue) { this.totalValue = totalValue; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
}
