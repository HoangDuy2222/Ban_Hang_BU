package com.ioc.internship.dto.inventory;

import java.util.List;

public class BulkImportRequestDTO {
    private String note;
    private List<BulkImportItemDTO> items;

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }

    public List<BulkImportItemDTO> getItems() { return items; }
    public void setItems(List<BulkImportItemDTO> items) { this.items = items; }
}
