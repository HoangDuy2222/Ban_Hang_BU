package com.ioc.internship.repository;

import com.ioc.internship.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    java.util.List<Category> findByParentIdIsNull();
    boolean existsByParentId(Long parentId);
}
