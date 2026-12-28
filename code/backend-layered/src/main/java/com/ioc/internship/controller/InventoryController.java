package com.ioc.internship.controller;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.dto.inventory.*;
import com.ioc.internship.security.CustomUserDetails;
import com.ioc.internship.service.InventoryService;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping(SystemConstants.API_ADMIN_INVENTORY_BASE)
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping("/overview")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<InventoryOverviewDTO> getOverviewStats() {
        return ResponseEntity.ok(inventoryService.getOverviewStats());
    }

    @GetMapping("/products")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<InventoryProductDTO>> getProducts(
            @RequestParam(required = false, defaultValue = SystemConstants.DEFAULT_PAGE_ONE_STR) Integer page,
            @RequestParam(required = false, defaultValue = SystemConstants.DEFAULT_PAGE_SIZE_STR) Integer pageSize,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String sortBy) {
        return ResponseEntity.ok(inventoryService.getProducts(page, pageSize, keyword, sortBy));
    }

    @PostMapping("/import")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> addStock(@RequestBody ImportStockRequestDTO request) {
        Long userId = getCurrentUserId();
        inventoryService.addStock(request, userId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/import-bulk")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> addStockBulk(@RequestBody BulkImportRequestDTO request) {
        Long userId = getCurrentUserId();
        inventoryService.addStockBulk(request, userId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/receipts/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<InventoryReceiptDetailsDTO> getReceiptDetails(@PathVariable Long id) {
        return ResponseEntity.ok(inventoryService.getReceiptDetails(id));
    }

    @GetMapping("/recent-imports")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<RecentTransactionDTO>> getRecentImports(
            @RequestParam(required = false, defaultValue = SystemConstants.DEFAULT_PAGE_ONE_STR) Integer page,
            @RequestParam(required = false, defaultValue = SystemConstants.DEFAULT_PAGE_SIZE_STR) Integer pageSize) {
        return ResponseEntity.ok(inventoryService.getRecentImports(page, pageSize));
    }

    @GetMapping("/recent-exports")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<RecentTransactionDTO>> getRecentExports(
            @RequestParam(required = false, defaultValue = SystemConstants.DEFAULT_PAGE_ONE_STR) Integer page,
            @RequestParam(required = false, defaultValue = SystemConstants.DEFAULT_PAGE_SIZE_STR) Integer pageSize) {
        return ResponseEntity.ok(inventoryService.getRecentExports(page, pageSize));
    }

    @GetMapping("/export/receipts")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<InventoryReceiptDetailsDTO>> getReceiptsReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        return ResponseEntity.ok(inventoryService.getReceiptsReport(startDate, endDate));
    }

    @GetMapping("/export/exports")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<RecentTransactionDTO>> getExportsReport(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        return ResponseEntity.ok(inventoryService.getExportsReport(startDate, endDate));
    }

    private Long getCurrentUserId() {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.getPrincipal() instanceof CustomUserDetails userDetails) {
                return userDetails.getUser().getId();
            }
        } catch (Exception ignored) {
        }
        return null;
    }
}
