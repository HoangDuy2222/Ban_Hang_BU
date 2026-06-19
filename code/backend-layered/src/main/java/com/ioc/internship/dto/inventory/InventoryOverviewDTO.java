package com.ioc.internship.dto.inventory;

public class InventoryOverviewDTO {
    private Long totalUniqueProducts;
    private Long totalStockUnits;
    private Long lowStockCount;
    private Long outOfStockCount;

    public InventoryOverviewDTO() {}

    public InventoryOverviewDTO(Long totalUniqueProducts, Long totalStockUnits, Long lowStockCount, Long outOfStockCount) {
        this.totalUniqueProducts = totalUniqueProducts;
        this.totalStockUnits = totalStockUnits;
        this.lowStockCount = lowStockCount;
        this.outOfStockCount = outOfStockCount;
    }

    public Long getTotalUniqueProducts() { return totalUniqueProducts; }
    public void setTotalUniqueProducts(Long totalUniqueProducts) { this.totalUniqueProducts = totalUniqueProducts; }

    public Long getTotalStockUnits() { return totalStockUnits; }
    public void setTotalStockUnits(Long totalStockUnits) { this.totalStockUnits = totalStockUnits; }

    public Long getLowStockCount() { return lowStockCount; }
    public void setLowStockCount(Long lowStockCount) { this.lowStockCount = lowStockCount; }

    public Long getOutOfStockCount() { return outOfStockCount; }
    public void setOutOfStockCount(Long outOfStockCount) { this.outOfStockCount = outOfStockCount; }
}
