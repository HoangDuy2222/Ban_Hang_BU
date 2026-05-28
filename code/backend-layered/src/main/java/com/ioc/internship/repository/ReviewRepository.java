package com.ioc.internship.repository;

import com.ioc.internship.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByOrderDetail_Product_IdProductOrderByCreatedDateDesc(Long idProduct);

    boolean existsByOrderDetail_IdOrderDetail(Long idOrderDetail);

    long countByOrderDetail_Product_IdProduct(Long idProduct);

    @Query("SELECT AVG(r.star) FROM Review r WHERE r.orderDetail.product.idProduct = :productId")
    Double getAverageStarForProduct(@Param("productId") Long productId);

    @Query("SELECT r.star, COUNT(r) FROM Review r WHERE r.orderDetail.product.idProduct = :productId GROUP BY r.star")
    List<Object[]> getRatingBreakdownForProduct(@Param("productId") Long productId);
}
