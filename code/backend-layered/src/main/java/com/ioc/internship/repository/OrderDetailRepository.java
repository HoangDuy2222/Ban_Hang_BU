package com.ioc.internship.repository;

import com.ioc.internship.entity.OrderDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderDetailRepository extends JpaRepository<OrderDetail, Long> {

    @Query("SELECT od FROM OrderDetail od WHERE od.order.user.id = :userId AND od.product.idProduct = :productId AND od.order.status = 4")
    List<OrderDetail> findCompletedPurchases(
            @Param("userId") Long userId,
            @Param("productId") Long productId);

    @Query("SELECT COALESCE(SUM(od.quantity), 0L) FROM OrderDetail od WHERE od.product.idProduct = :productId")
    Long sumQuantitySoldByProductId(@Param("productId") Long productId);

    @Query("SELECT od FROM OrderDetail od WHERE od.order.status != 5 ORDER BY od.createDate DESC")
    org.springframework.data.domain.Page<OrderDetail> findRecentExports(
            org.springframework.data.domain.Pageable pageable);

    @Query("SELECT od FROM OrderDetail od WHERE od.order.status != 5 AND od.createDate >= :startDate AND od.createDate <= :endDate ORDER BY od.createDate DESC")
    List<OrderDetail> findExportsByDateRange(
            @Param("startDate") java.time.LocalDateTime startDate,
            @Param("endDate") java.time.LocalDateTime endDate);
}
