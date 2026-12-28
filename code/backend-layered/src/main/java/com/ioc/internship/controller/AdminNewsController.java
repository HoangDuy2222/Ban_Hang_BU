package com.ioc.internship.controller;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.dto.NewsArticleDTO;
import com.ioc.internship.dto.NewsCategoryDTO;
import com.ioc.internship.dto.NewsStatsDTO;
import com.ioc.internship.dto.ProductDTO;
import com.ioc.internship.dto.request.NewsArticleRequestDTO;
import com.ioc.internship.dto.request.NewsCategoryRequestDTO;
import com.ioc.internship.dto.response.PaginatedRes;
import com.ioc.internship.security.CustomUserDetails;
import com.ioc.internship.service.NewsService;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(SystemConstants.API_ADMIN_NEWS_BASE)
@PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
public class AdminNewsController {

    private final NewsService newsService;

    public AdminNewsController(NewsService newsService) {
        this.newsService = newsService;
    }

    @GetMapping("/stats")
    public ResponseEntity<NewsStatsDTO> getAdminStats() {
        return ResponseEntity.ok(newsService.getAdminStats());
    }

    @GetMapping
    public ResponseEntity<PaginatedRes<NewsArticleDTO>> getAdminArticles(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Integer status,
            @RequestParam(defaultValue = SystemConstants.DEFAULT_PAGE_ZERO_STR) int page,
            @RequestParam(defaultValue = SystemConstants.DEFAULT_ADMIN_NEWS_PAGE_SIZE_STR) int size) {
        Pageable pageable = PageRequest.of(
                Math.max(page, 0),
                size > 0 ? size : SystemConstants.DEFAULT_ADMIN_NEWS_PAGE_SIZE,
                Sort.by(Sort.Direction.DESC, SystemConstants.SORT_FIELD_ID_ARTICLE));
        return ResponseEntity.ok(newsService.getAdminArticles(keyword, categoryId, status, pageable));
    }

    @GetMapping("/{id:\\d+}")
    public ResponseEntity<NewsArticleDTO> getAdminArticleById(@PathVariable Long id) {
        return ResponseEntity.ok(newsService.getAdminArticleById(id));
    }

    @PostMapping
    public ResponseEntity<NewsArticleDTO> createArticle(@Valid @RequestBody NewsArticleRequestDTO request) {
        return ResponseEntity.ok(newsService.createArticle(request, getCurrentUserId()));
    }

    @PutMapping("/{id:\\d+}")
    public ResponseEntity<NewsArticleDTO> updateArticle(
            @PathVariable Long id,
            @Valid @RequestBody NewsArticleRequestDTO request) {
        return ResponseEntity.ok(newsService.updateArticle(id, request, getCurrentUserId()));
    }

    @PatchMapping("/{id:\\d+}/status")
    public ResponseEntity<NewsArticleDTO> updateArticleStatus(
            @PathVariable Long id,
            @RequestParam Integer status) {
        return ResponseEntity.ok(newsService.updateArticleStatus(id, status, getCurrentUserId()));
    }

    @DeleteMapping("/{id:\\d+}")
    public ResponseEntity<Void> deleteArticle(@PathVariable Long id) {
        newsService.deleteArticle(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/categories")
    public ResponseEntity<List<NewsCategoryDTO>> getCategories() {
        return ResponseEntity.ok(newsService.getCategories());
    }

    @PostMapping("/categories")
    public ResponseEntity<NewsCategoryDTO> createCategory(@Valid @RequestBody NewsCategoryRequestDTO request) {
        return ResponseEntity.ok(newsService.createCategory(request));
    }

    @GetMapping("/available-products")
    public ResponseEntity<List<ProductDTO>> getAvailableProducts() {
        return ResponseEntity.ok(newsService.getAvailableProductsForSuggestion());
    }

    private Long getCurrentUserId() {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.getPrincipal() instanceof CustomUserDetails userDetails) {
                return userDetails.getUser().getId();
            }
        } catch (Exception ignored) {
        }
        return null;
    }
}
