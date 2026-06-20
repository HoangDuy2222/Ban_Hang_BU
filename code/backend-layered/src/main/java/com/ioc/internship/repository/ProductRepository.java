package com.ioc.internship.repository;

import com.ioc.internship.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.repository.query.Param;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
       Page<Product> findByCategory_IdCategory(Long categoryId, Pageable pageable);
       
       List<Product> findByPromotion_IdPromotion(Long promotionId);

       @Query("SELECT p.category.idCategory, COUNT(p) FROM Product p GROUP BY p.category.idCategory")
       List<Object[]> countProductsByCategory();

       @Query("SELECT DISTINCT p.origin FROM Product p WHERE p.origin IS NOT NULL AND TRIM(p.origin) != '' ORDER BY p.origin")
       List<String> findDistinctOrigins();

       @Query("SELECT p FROM Product p LEFT JOIN p.promotion promo WHERE " +
           "(:keywordPattern IS NULL OR LOWER(p.name) LIKE :keywordPattern) AND " +
           "(:categoryId IS NULL OR p.category.idCategory = :categoryId OR p.category.parentId = :categoryId) AND " +
           "(:brands IS NULL OR p.brand IN :brands) AND " +
           "(:origins IS NULL OR p.origin IN :origins) AND " +
           "(:minPrice IS NULL OR CASE WHEN (promo IS NOT NULL AND (promo.startDate IS NULL OR promo.startDate <= :now) AND (promo.endDate IS NULL OR promo.endDate >= :now)) THEN (p.price * (100.0 - promo.promotionValue) / 100.0) ELSE p.price END >= :minPrice) AND " +
           "(:maxPrice IS NULL OR CASE WHEN (promo IS NOT NULL AND (promo.startDate IS NULL OR promo.startDate <= :now) AND (promo.endDate IS NULL OR promo.endDate >= :now)) THEN (p.price * (100.0 - promo.promotionValue) / 100.0) ELSE p.price END <= :maxPrice)")
    Page<Product> findProductsWithFilters(@Param("keywordPattern") String keywordPattern,
                                          @Param("categoryId") Long categoryId, 
                                          @Param("brands") List<String> brands, 
                                          @Param("origins") List<String> origins,
                                          @Param("minPrice") Double minPrice, 
                                          @Param("maxPrice") Double maxPrice, 
                                          @Param("now") LocalDateTime now,
                                          Pageable pageable);

    @Query("SELECT p FROM Product p LEFT JOIN p.promotion promo WHERE " +
           "(:keywordPattern IS NULL OR LOWER(p.name) LIKE :keywordPattern) AND " +
           "(:categoryId IS NULL OR p.category.idCategory = :categoryId OR p.category.parentId = :categoryId) AND " +
           "(:brands IS NULL OR p.brand IN :brands) AND " +
           "(:origins IS NULL OR p.origin IN :origins) AND " +
           "(:minPrice IS NULL OR CASE WHEN (promo IS NOT NULL AND (promo.startDate IS NULL OR promo.startDate <= :now) AND (promo.endDate IS NULL OR promo.endDate >= :now)) THEN (p.price * (100.0 - promo.promotionValue) / 100.0) ELSE p.price END >= :minPrice) AND " +
           "(:maxPrice IS NULL OR CASE WHEN (promo IS NOT NULL AND (promo.startDate IS NULL OR promo.startDate <= :now) AND (promo.endDate IS NULL OR promo.endDate >= :now)) THEN (p.price * (100.0 - promo.promotionValue) / 100.0) ELSE p.price END <= :maxPrice) " +
           "ORDER BY CASE WHEN (promo IS NOT NULL AND (promo.startDate IS NULL OR promo.startDate <= :now) AND (promo.endDate IS NULL OR promo.endDate >= :now)) THEN (p.price * (100.0 - promo.promotionValue) / 100.0) ELSE p.price END ASC")
    Page<Product> findProductsWithFiltersSortByPriceAsc(@Param("keywordPattern") String keywordPattern,
                                                        @Param("categoryId") Long categoryId, 
                                                        @Param("brands") List<String> brands, 
                                                        @Param("origins") List<String> origins,
                                                        @Param("minPrice") Double minPrice, 
                                                        @Param("maxPrice") Double maxPrice, 
                                                        @Param("now") LocalDateTime now,
                                                        Pageable pageable);

    @Query("SELECT p FROM Product p LEFT JOIN p.promotion promo WHERE " +
           "(:keywordPattern IS NULL OR LOWER(p.name) LIKE :keywordPattern) AND " +
           "(:categoryId IS NULL OR p.category.idCategory = :categoryId OR p.category.parentId = :categoryId) AND " +
           "(:brands IS NULL OR p.brand IN :brands) AND " +
           "(:origins IS NULL OR p.origin IN :origins) AND " +
           "(:minPrice IS NULL OR CASE WHEN (promo IS NOT NULL AND (promo.startDate IS NULL OR promo.startDate <= :now) AND (promo.endDate IS NULL OR promo.endDate >= :now)) THEN (p.price * (100.0 - promo.promotionValue) / 100.0) ELSE p.price END >= :minPrice) AND " +
           "(:maxPrice IS NULL OR CASE WHEN (promo IS NOT NULL AND (promo.startDate IS NULL OR promo.startDate <= :now) AND (promo.endDate IS NULL OR promo.endDate >= :now)) THEN (p.price * (100.0 - promo.promotionValue) / 100.0) ELSE p.price END <= :maxPrice) " +
           "ORDER BY CASE WHEN (promo IS NOT NULL AND (promo.startDate IS NULL OR promo.startDate <= :now) AND (promo.endDate IS NULL OR promo.endDate >= :now)) THEN (p.price * (100.0 - promo.promotionValue) / 100.0) ELSE p.price END DESC")
    Page<Product> findProductsWithFiltersSortByPriceDesc(@Param("keywordPattern") String keywordPattern,
                                                         @Param("categoryId") Long categoryId, 
                                                         @Param("brands") List<String> brands, 
                                                         @Param("origins") List<String> origins,
                                                         @Param("minPrice") Double minPrice, 
                                                         @Param("maxPrice") Double maxPrice, 
                                                         @Param("now") LocalDateTime now,
                                                         Pageable pageable);

       @Query("SELECT DISTINCT p.brand FROM Product p WHERE p.brand IS NOT NULL AND TRIM(p.brand) != '' ORDER BY p.brand")
       List<String> findDistinctBrands();

       @Query("SELECT p FROM Product p WHERE p.promotion IS NOT NULL AND (p.promotion.startDate IS NULL OR p.promotion.startDate <= :now) AND (p.promotion.endDate IS NULL OR p.promotion.endDate >= :now) AND p.status = 1")
       List<Product> findFlashSales(@Param("now") LocalDateTime now, Pageable pageable);

       @Query("SELECT p FROM Product p WHERE p.star >= 4 AND p.status = 1 ORDER BY p.star DESC")
       List<Product> findHotDeals(Pageable pageable);

       @Query("SELECT DISTINCT p FROM Product p JOIN FETCH p.priceLists JOIN FETCH p.category WHERE p.status = 1")
       List<Product> findWholesales(Pageable pageable);

       @Query("SELECT p FROM Product p WHERE p.status = 1 ORDER BY p.idProduct DESC")
       List<Product> findFeaturedProducts(Pageable pageable);

       @Query("SELECT SUM(p.quantity) FROM Product p")
       Long sumTotalStockUnits();

       @Query("SELECT COUNT(p) FROM Product p WHERE p.quantity > 0 AND p.quantity <= 20")
       Long countLowStockProducts();

       @Query("SELECT COUNT(p) FROM Product p WHERE p.quantity <= 0")
       Long countOutOfStockProducts();

       @Query("SELECT p FROM Product p WHERE " +
              "(:keywordPattern IS NULL OR LOWER(p.name) LIKE :keywordPattern OR LOWER(p.sku) LIKE :keywordPattern)")
       Page<Product> searchInventoryProducts(@Param("keywordPattern") String keywordPattern, Pageable pageable);

       @Query("SELECT COUNT(p) FROM Product p WHERE p.promotion IS NOT NULL AND p.promotion.status = 1")
       long countProductsWithPromotion();

       @Query("SELECT p FROM Product p WHERE p.promotion IS NULL OR (:promotionId IS NOT NULL AND p.promotion.idPromotion = :promotionId)")
       List<Product> findProductsAvailableForPromotion(@Param("promotionId") Long promotionId);
}
