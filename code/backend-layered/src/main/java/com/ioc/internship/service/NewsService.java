package com.ioc.internship.service;

import com.ioc.internship.dto.NewsArticleDTO;
import com.ioc.internship.dto.NewsCategoryDTO;
import com.ioc.internship.dto.NewsHomeResponseDTO;
import com.ioc.internship.dto.NewsStatsDTO;
import com.ioc.internship.dto.ProductDTO;
import com.ioc.internship.dto.request.NewsArticleRequestDTO;
import com.ioc.internship.dto.request.NewsCategoryRequestDTO;
import com.ioc.internship.dto.response.PaginatedRes;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface NewsService {

    NewsHomeResponseDTO getNewsHome(int page, int size, Long categoryId, String keyword);

    PaginatedRes<NewsArticleDTO> getPublishedArticles(int page, int size, Long categoryId, String keyword);

    NewsArticleDTO getPublishedArticleBySlug(String slug);

    List<NewsCategoryDTO> getCategories();

    NewsCategoryDTO createCategory(NewsCategoryRequestDTO request);

    void subscribeNewsletter(String email);

    // Admin methods
    NewsStatsDTO getAdminStats();

    PaginatedRes<NewsArticleDTO> getAdminArticles(String keyword, Long categoryId, Integer status, Pageable pageable);

    NewsArticleDTO getAdminArticleById(Long id);

    NewsArticleDTO createArticle(NewsArticleRequestDTO request, Long userId);

    NewsArticleDTO updateArticle(Long id, NewsArticleRequestDTO request, Long userId);

    NewsArticleDTO updateArticleStatus(Long id, Integer status, Long userId);

    void deleteArticle(Long id);

    List<ProductDTO> getAvailableProductsForSuggestion();
}
