package com.ioc.internship.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "inventory_receipts")
public class InventoryReceipt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_receipt")
    private Long idReceipt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "total_value")
    private BigDecimal totalValue;

    @Column(name = "note")
    private String note;

    @Column(name = "create_date", updatable = false)
    private LocalDateTime createDate;

    @OneToMany(mappedBy = "inventoryReceipt", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<InventoryReceiptDetail> details;

    @PrePersist
    protected void onCreate() {
        createDate = LocalDateTime.now();
    }

    public Long getIdReceipt() { return idReceipt; }
    public void setIdReceipt(Long idReceipt) { this.idReceipt = idReceipt; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public BigDecimal getTotalValue() { return totalValue; }
    public void setTotalValue(BigDecimal totalValue) { this.totalValue = totalValue; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }

    public LocalDateTime getCreateDate() { return createDate; }
    public void setCreateDate(LocalDateTime createDate) { this.createDate = createDate; }

    public List<InventoryReceiptDetail> getDetails() { return details; }
    public void setDetails(List<InventoryReceiptDetail> details) { this.details = details; }
}
