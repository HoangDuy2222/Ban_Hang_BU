package com.ioc.internship.controller;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.dto.NewsArticleDTO;
import com.ioc.internship.dto.NewsCategoryDTO;
import com.ioc.internship.dto.NewsHomeResponseDTO;
import com.ioc.internship.dto.request.NewsletterSubscribeRequestDTO;
import com.ioc.internship.dto.response.PaginatedRes;
import com.ioc.internship.service.NewsService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping(SystemConstants.API_NEWS_BASE)
public class NewsController {

    private final NewsService newsService;

    public NewsController(NewsService newsService) {
        this.newsService = newsService;
    }

    @GetMapping("/home")
    public ResponseEntity<NewsHomeResponseDTO> getNewsHome(
            @RequestParam(defaultValue = SystemConstants.DEFAULT_PAGE_ZERO_STR) int page,
            @RequestParam(defaultValue = SystemConstants.DEFAULT_NEWS_PAGE_SIZE_STR) int size,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(newsService.getNewsHome(page, size, categoryId, keyword));
    }

    @GetMapping
    public ResponseEntity<PaginatedRes<NewsArticleDTO>> getPublishedArticles(
            @RequestParam(defaultValue = SystemConstants.DEFAULT_PAGE_ZERO_STR) int page,
            @RequestParam(defaultValue = SystemConstants.DEFAULT_NEWS_PAGE_SIZE_STR) int size,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(newsService.getPublishedArticles(page, size, categoryId, keyword));
    }

    @GetMapping("/categories")
    public ResponseEntity<List<NewsCategoryDTO>> getCategories() {
        return ResponseEntity.ok(newsService.getCategories());
    }

    @GetMapping("/{slug:.+}")
    public ResponseEntity<NewsArticleDTO> getArticleBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(newsService.getPublishedArticleBySlug(slug));
    }

    @PostMapping("/newsletter")
    public ResponseEntity<Map<String, Object>> subscribeNewsletter(
            @Valid @RequestBody NewsletterSubscribeRequestDTO request) {
        newsService.subscribeNewsletter(request.getEmail());
        return ResponseEntity.ok(Map.of(
                SystemConstants.KEY_SUCCESS, true,
                SystemConstants.KEY_MESSAGE, TextBundle.getText("msg.newsletter.subscribe.success")));
    }
}
