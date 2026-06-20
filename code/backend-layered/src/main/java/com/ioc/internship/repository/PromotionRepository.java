package com.ioc.internship.repository;

import com.ioc.internship.entity.Promotion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PromotionRepository extends JpaRepository<Promotion, Long> {
    @Query("SELECT p FROM Promotion p WHERE (p.startDate IS NULL OR p.startDate <= :now) AND (p.endDate IS NULL OR p.endDate >= :now) AND p.status = 1")
    List<Promotion> findActivePromotions(@Param("now") LocalDateTime now);

    @Query("SELECT p FROM Promotion p WHERE LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "AND (:status IS NULL OR p.status = :status) " +
           "AND (:timeStatus IS NULL OR " +
           "  (:timeStatus = 'running' AND p.startDate <= CURRENT_TIMESTAMP AND p.endDate >= CURRENT_TIMESTAMP) OR " +
           "  (:timeStatus = 'scheduled' AND p.startDate > CURRENT_TIMESTAMP) OR " +
           "  (:timeStatus = 'expired' AND p.endDate < CURRENT_TIMESTAMP))")
    org.springframework.data.domain.Page<Promotion> findByFilters(@Param("keyword") String keyword, 
                                                                  @Param("status") Integer status, 
                                                                  @Param("timeStatus") String timeStatus, 
                                                                  org.springframework.data.domain.Pageable pageable);

    @Query("SELECT COUNT(p) FROM Promotion p WHERE p.status = 1 AND p.startDate <= CURRENT_TIMESTAMP AND p.endDate >= CURRENT_TIMESTAMP")
    long countRunningPromotions();

    @Query("SELECT COUNT(p) FROM Promotion p WHERE p.status = 1 AND p.startDate > CURRENT_TIMESTAMP")
    long countUpcomingPromotions();
}
