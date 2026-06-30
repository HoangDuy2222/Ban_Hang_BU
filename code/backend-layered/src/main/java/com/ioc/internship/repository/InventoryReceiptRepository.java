package com.ioc.internship.repository;

import com.ioc.internship.entity.InventoryReceipt;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface InventoryReceiptRepository extends JpaRepository<InventoryReceipt, Long> {
    
    @Query("SELECT r FROM InventoryReceipt r ORDER BY r.createDate DESC")
    Page<InventoryReceipt> findRecentReceipts(Pageable pageable);

    @Query("SELECT r FROM InventoryReceipt r WHERE r.createDate >= :startDate AND r.createDate <= :endDate ORDER BY r.createDate DESC")
    List<InventoryReceipt> findReceiptsByDateRange(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate);

    @Query("SELECT r FROM InventoryReceipt r WHERE r.createDate >= :startDate AND r.createDate <= :endDate AND r.totalValue >= 0 ORDER BY r.createDate DESC")
    List<InventoryReceipt> findPositiveReceiptsByDateRange(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate);

    Page<InventoryReceipt> findByTotalValueGreaterThanEqualOrderByCreateDateDesc(
            java.math.BigDecimal totalValue,
            Pageable pageable);

    List<InventoryReceipt> findByTotalValueLessThanOrderByCreateDateDesc(
            java.math.BigDecimal totalValue,
            Pageable pageable);

    List<InventoryReceipt> findByCreateDateBetweenAndTotalValueLessThan(
            LocalDateTime start,
            LocalDateTime end,
            java.math.BigDecimal totalValue);
}
