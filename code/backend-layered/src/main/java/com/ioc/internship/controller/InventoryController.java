package com.ioc.internship.controller;

import com.ioc.internship.dto.inventory.ImportStockRequestDTO;
import com.ioc.internship.dto.inventory.InventoryOverviewDTO;
import com.ioc.internship.dto.inventory.InventoryProductDTO;
import com.ioc.internship.dto.inventory.RecentTransactionDTO;
import com.ioc.internship.service.InventoryService;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/inventory")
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
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize,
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

    @GetMapping("/recent-imports")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<RecentTransactionDTO>> getRecentImports(
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize) {
        return ResponseEntity.ok(inventoryService.getRecentImports(page, pageSize));
    }

    @GetMapping("/recent-exports")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<RecentTransactionDTO>> getRecentExports(
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "10") Integer pageSize) {
        return ResponseEntity.ok(inventoryService.getRecentExports(page, pageSize));
    }

    private Long getCurrentUserId() {
        try {
            org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder
                    .getContext().getAuthentication();
            if (auth != null && auth.getPrincipal() instanceof com.ioc.internship.security.CustomUserDetails) {
                return ((com.ioc.internship.security.CustomUserDetails) auth.getPrincipal()).getUser().getId();
            }
        } catch (Exception e) {
            // Ignore
        }
        return null;
    }
}
