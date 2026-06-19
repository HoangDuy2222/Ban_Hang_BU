package com.ioc.internship.repository;

import com.ioc.internship.entity.InventoryReceipt;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface InventoryReceiptRepository extends JpaRepository<InventoryReceipt, Long> {
    
    @Query("SELECT r FROM InventoryReceipt r ORDER BY r.createDate DESC")
    Page<InventoryReceipt> findRecentReceipts(Pageable pageable);
}
