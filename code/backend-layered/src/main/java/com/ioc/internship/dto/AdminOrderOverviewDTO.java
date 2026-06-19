package com.ioc.internship.dto;

import java.math.BigDecimal;

public class AdminOrderOverviewDTO {
    private long totalOrders;
    private long processingOrders; // Chờ xác nhận
    private BigDecimal totalRevenue;
    private long totalProductsSold;
    private long pendingCount; // status 1
    private long confirmedCount; // status 2
    private long shippingCount; // status 3
    private long completedCount; // status 4
    private long cancelledCount; // status 5

    public AdminOrderOverviewDTO() {
    }

    public AdminOrderOverviewDTO(long totalOrders, long processingOrders, BigDecimal totalRevenue, long totalProductsSold) {
        this.totalOrders = totalOrders;
        this.processingOrders = processingOrders;
        this.totalRevenue = totalRevenue;
        this.totalProductsSold = totalProductsSold;
    }

    public long getTotalOrders() {
        return totalOrders;
    }

    public void setTotalOrders(long totalOrders) {
        this.totalOrders = totalOrders;
    }

    public long getProcessingOrders() {
        return processingOrders;
    }

    public void setProcessingOrders(long processingOrders) {
        this.processingOrders = processingOrders;
    }

    public BigDecimal getTotalRevenue() {
        return totalRevenue;
    }

    public void setTotalRevenue(BigDecimal totalRevenue) {
        this.totalRevenue = totalRevenue;
    }

    public long getTotalProductsSold() {
        return totalProductsSold;
    }

    public void setTotalProductsSold(long totalProductsSold) {
        this.totalProductsSold = totalProductsSold;
    }

    public long getPendingCount() { return pendingCount; }
    public void setPendingCount(long pendingCount) { this.pendingCount = pendingCount; }

    public long getConfirmedCount() { return confirmedCount; }
    public void setConfirmedCount(long confirmedCount) { this.confirmedCount = confirmedCount; }

    public long getShippingCount() { return shippingCount; }
    public void setShippingCount(long shippingCount) { this.shippingCount = shippingCount; }

    public long getCompletedCount() { return completedCount; }
    public void setCompletedCount(long completedCount) { this.completedCount = completedCount; }

    public long getCancelledCount() { return cancelledCount; }
    public void setCancelledCount(long cancelledCount) { this.cancelledCount = cancelledCount; }
}
