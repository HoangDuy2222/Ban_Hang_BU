package com.ioc.internship.repository;

import com.ioc.internship.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUser_Id(Long userId);

    @org.springframework.data.jpa.repository.Query("SELECT o FROM Order o LEFT JOIN o.address a WHERE " +
            "(:status IS NULL OR o.status = :status) AND " +
            "(CAST(:keyword AS text) IS NULL OR LOWER(a.fullName) LIKE LOWER(CONCAT('%', CAST(:keyword AS text), '%')) OR LOWER(a.phone) LIKE LOWER(CONCAT('%', CAST(:keyword AS text), '%'))) AND "
            +
            "(CAST(:startDate AS java.time.LocalDateTime) IS NULL OR o.createDate >= :startDate) AND " +
            "(CAST(:endDate AS java.time.LocalDateTime) IS NULL OR o.createDate <= :endDate) " +
            "ORDER BY o.createDate DESC")
    org.springframework.data.domain.Page<Order> findForAdmin(
            @org.springframework.data.repository.query.Param("status") Integer status,
            @org.springframework.data.repository.query.Param("keyword") String keyword,
            @org.springframework.data.repository.query.Param("startDate") java.time.LocalDateTime startDate,
            @org.springframework.data.repository.query.Param("endDate") java.time.LocalDateTime endDate,
            org.springframework.data.domain.Pageable pageable);

    long countByStatus(Integer status);

    @org.springframework.data.jpa.repository.Query("SELECT SUM(o.totalPrice) FROM Order o WHERE o.status = :status")
    java.math.BigDecimal sumTotalPriceByStatus(
            @org.springframework.data.repository.query.Param("status") Integer status);

    @org.springframework.data.jpa.repository.Query("SELECT SUM(d.quantity) FROM OrderDetail d WHERE d.order.status = :status")
    Long sumProductsSoldByStatus(@org.springframework.data.repository.query.Param("status") Integer status);

    @org.springframework.data.jpa.repository.Query("SELECT COUNT(o) FROM Order o WHERE o.discountPrice > 0 AND o.status != 5")
    long countOrdersWithDiscount();

    List<Order> findByStatusNotOrderByCreateDateDesc(
            Integer status,
            org.springframework.data.domain.Pageable pageable);

    List<Order> findByCreateDateBetweenAndStatusNot(
            java.time.LocalDateTime start,
            java.time.LocalDateTime end,
            Integer status);
}
