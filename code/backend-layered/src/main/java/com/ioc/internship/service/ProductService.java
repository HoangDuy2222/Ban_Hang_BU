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
    ProductsPageResponseDTO getProducts(Integer page, Integer pageSize, String keyword, Long categoryId, List<String> brands, List<String> origins, Double minPrice, Double maxPrice, String sortBy);
    List<String> getBrands();
    List<String> getOrigins();
    List<CategoryDTO> getCategories();
    ProductDTO getProductBySlug(String slug);
    boolean canReview(Long productId, Long userId);
    ReviewDTO addReview(Long userId, CreateReviewRequestDTO request);
}

