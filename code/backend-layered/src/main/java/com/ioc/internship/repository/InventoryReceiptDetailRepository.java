package com.ioc.internship.repository;

import com.ioc.internship.entity.InventoryReceiptDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface InventoryReceiptDetailRepository extends JpaRepository<InventoryReceiptDetail, Long> {
    
    List<InventoryReceiptDetail> findByInventoryReceipt_IdReceipt(Long idReceipt);
}
