package com.ioc.internship.service;

import com.ioc.internship.dto.CategoryDTO;
import com.ioc.internship.dto.FeaturedHomeResponseDTO;
import com.ioc.internship.dto.ProductDTO;
import com.ioc.internship.dto.ProductsPageResponseDTO;

import java.util.List;

public interface ProductService {
    FeaturedHomeResponseDTO getFeaturedHome();

    ProductsPageResponseDTO getProducts(Integer page, Integer pageSize, String keyword, Long categoryId,
            List<String> brands, List<String> origins, Double minPrice, Double maxPrice, String sortBy);

    List<String> getBrands();

    List<String> getOrigins();

    List<CategoryDTO> getCategories();

    List<com.ioc.internship.dto.UnitDTO> getUnits();

    com.ioc.internship.dto.UnitDTO createUnit(String name);

    void deleteUnit(Long id);

    CategoryDTO createCategory(com.ioc.internship.dto.CategoryRequestDTO requestDTO, Long userId);

    CategoryDTO updateCategory(Long id, com.ioc.internship.dto.CategoryRequestDTO requestDTO, Long userId);

    void deleteCategory(Long id);

    ProductDTO getProductBySlug(String slug);

    ProductDTO createProduct(com.ioc.internship.dto.ProductRequestDTO requestDTO, Long userId);

    ProductDTO updateProduct(Long id, com.ioc.internship.dto.ProductRequestDTO requestDTO, Long userId);

    void deleteProduct(Long id);

    void updateSellingPrice(Long id, java.math.BigDecimal sellingPrice);
}
