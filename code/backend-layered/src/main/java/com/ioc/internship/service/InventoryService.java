package com.ioc.internship.service;

import com.ioc.internship.dto.inventory.*;
import org.springframework.data.domain.Page;

public interface InventoryService {
    InventoryOverviewDTO getOverviewStats();
    
    Page<InventoryProductDTO> getProducts(Integer page, Integer pageSize, String keyword, String sortBy);
    
    void addStock(ImportStockRequestDTO request, Long userId);
    
    void addStockBulk(BulkImportRequestDTO request, Long userId);
    
    InventoryReceiptDetailsDTO getReceiptDetails(Long idReceipt);
    
    Page<RecentTransactionDTO> getRecentImports(Integer page, Integer pageSize);
    
    Page<RecentTransactionDTO> getRecentExports(Integer page, Integer pageSize);

    java.util.List<InventoryReceiptDetailsDTO> getReceiptsReport(java.time.LocalDateTime start, java.time.LocalDateTime end);
    
    java.util.List<RecentTransactionDTO> getExportsReport(java.time.LocalDateTime start, java.time.LocalDateTime end);
}
