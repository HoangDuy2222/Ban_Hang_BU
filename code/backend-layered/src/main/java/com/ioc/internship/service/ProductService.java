package com.ioc.internship.service;

import com.ioc.internship.dto.CategoryDTO;
import com.ioc.internship.dto.CreateReviewRequestDTO;
import com.ioc.internship.dto.FeaturedHomeResponseDTO;
import com.ioc.internship.dto.ProductDTO;
import com.ioc.internship.dto.ProductsPageResponseDTO;
import com.ioc.internship.dto.ReviewDTO;

import java.util.List;

public interface ProductService {
    FeaturedHomeResponseDTO getFeaturedHome();
    ProductsPageResponseDTO getProducts(Integer page, Integer pageSize, Long categoryId, List<String> brands, Double minPrice, Double maxPrice);
    List<String> getBrands();
    List<CategoryDTO> getCategories();
    ProductDTO getProductBySlug(String slug);
    boolean canReview(Long productId, Long userId);
    ReviewDTO addReview(Long userId, CreateReviewRequestDTO request);
}

