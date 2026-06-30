package com.ioc.internship.dto.inventory;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class InventoryReceiptDetailsDTO {
    private Long idReceipt;
    private LocalDateTime createDate;
    private String importerName;
    private String note;
    private BigDecimal totalValue;
    private List<ReceiptDetailItemDTO> items;

    public Long getIdReceipt() { return idReceipt; }
    public void setIdReceipt(Long idReceipt) { this.idReceipt = idReceipt; }

    public LocalDateTime getCreateDate() { return createDate; }
    public void setCreateDate(LocalDateTime createDate) { this.createDate = createDate; }

    public String getImporterName() { return importerName; }
    public void setImporterName(String importerName) { this.importerName = importerName; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }

    public BigDecimal getTotalValue() { return totalValue; }
    public void setTotalValue(BigDecimal totalValue) { this.totalValue = totalValue; }

    public List<ReceiptDetailItemDTO> getItems() { return items; }
    public void setItems(List<ReceiptDetailItemDTO> items) { this.items = items; }
}
