package com.ioc.internship.repository;

import com.ioc.internship.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    Page<Product> findByCategory_IdCategory(Long categoryId, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.promotion IS NOT NULL AND p.promotionPrice < p.price AND p.status = 1")
    List<Product> findFlashSales(Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.star >= 4 AND p.status = 1 ORDER BY p.star DESC")
    List<Product> findHotDeals(Pageable pageable);

    @Query("SELECT DISTINCT p FROM Product p JOIN p.priceLists pl WHERE p.status = 1")
    List<Product> findWholesales(Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.status = 1 ORDER BY p.idProduct DESC")
    List<Product> findFeaturedProducts(Pageable pageable);
}
