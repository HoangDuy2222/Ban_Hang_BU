package com.ioc.internship.service;

import com.ioc.internship.dto.inventory.ImportStockRequestDTO;
import com.ioc.internship.dto.inventory.InventoryOverviewDTO;
import com.ioc.internship.dto.inventory.InventoryProductDTO;
import com.ioc.internship.dto.inventory.RecentTransactionDTO;
import org.springframework.data.domain.Page;

public interface InventoryService {
    InventoryOverviewDTO getOverviewStats();
    
    Page<InventoryProductDTO> getProducts(Integer page, Integer pageSize, String keyword, String sortBy);
    
    void addStock(ImportStockRequestDTO request, Long userId);
    
    Page<RecentTransactionDTO> getRecentImports(Integer page, Integer pageSize);
    
    Page<RecentTransactionDTO> getRecentExports(Integer page, Integer pageSize);
}
