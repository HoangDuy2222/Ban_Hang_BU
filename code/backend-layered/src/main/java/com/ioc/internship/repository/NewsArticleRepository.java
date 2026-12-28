package com.ioc.internship.repository;

import com.ioc.internship.entity.NewsArticle;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface NewsArticleRepository extends JpaRepository<NewsArticle, Long> {

    Optional<NewsArticle> findBySlug(String slug);

    boolean existsBySlug(String slug);

    @Query("SELECT a FROM NewsArticle a WHERE a.status = :status " +
           "AND (:categoryId IS NULL OR a.category.idNewsCategory = :categoryId) " +
           "AND (:keyword = '' OR LOWER(a.title) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "     OR LOWER(a.summary) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "     OR LOWER(a.authorName) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "     OR LOWER(COALESCE(a.tags, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
           "ORDER BY a.publishedDate DESC, a.idArticle DESC")
    Page<NewsArticle> findPublishedArticles(
            @Param("status") Integer status,
            @Param("categoryId") Long categoryId,
            @Param("keyword") String keyword,
            Pageable pageable);

    @Query("SELECT a FROM NewsArticle a WHERE " +
           "(:status IS NULL OR a.status = :status) " +
           "AND (:categoryId IS NULL OR a.category.idNewsCategory = :categoryId) " +
           "AND (:keyword = '' OR LOWER(a.title) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "     OR LOWER(a.authorName) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<NewsArticle> findAdminArticles(
            @Param("keyword") String keyword,
            @Param("categoryId") Long categoryId,
            @Param("status") Integer status,
            Pageable pageable);

    List<NewsArticle> findByStatusAndIsFeaturedTrueOrderByPublishedDateDescIdArticleDesc(
            Integer status, Pageable pageable);

    List<NewsArticle> findByStatusOrderByViewCountDescPublishedDateDesc(
            Integer status, Pageable pageable);

    @Query("SELECT a FROM NewsArticle a WHERE a.status = :status AND a.idArticle <> :excludeId " +
           "ORDER BY CASE WHEN (:categoryId IS NOT NULL AND a.category.idNewsCategory = :categoryId) THEN 0 ELSE 1 END, " +
           "a.publishedDate DESC, a.idArticle DESC")
    List<NewsArticle> findRelatedArticles(
            @Param("status") Integer status,
            @Param("excludeId") Long excludeId,
            @Param("categoryId") Long categoryId,
            Pageable pageable);

    long countByStatus(Integer status);

    long countByCreateDateGreaterThanEqual(LocalDateTime startOfMonth);

    @Query("SELECT COALESCE(SUM(a.viewCount), 0) FROM NewsArticle a")
    Long sumTotalViews();
}
