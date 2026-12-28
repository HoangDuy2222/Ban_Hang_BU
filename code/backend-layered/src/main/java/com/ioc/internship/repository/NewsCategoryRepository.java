package com.ioc.internship.repository;

import com.ioc.internship.entity.NewsCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NewsCategoryRepository extends JpaRepository<NewsCategory, Long> {
    List<NewsCategory> findByStatusOrderByIdNewsCategoryAsc(Integer status);
    Optional<NewsCategory> findBySlug(String slug);
    boolean existsBySlug(String slug);
}
