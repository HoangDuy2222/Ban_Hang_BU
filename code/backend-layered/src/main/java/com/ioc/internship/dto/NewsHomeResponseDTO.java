package com.ioc.internship.dto;

import com.ioc.internship.dto.response.PaginatedRes;

import java.util.List;

public class NewsHomeResponseDTO {
    private NewsArticleDTO featuredMain;
    private List<NewsArticleDTO> featuredSub;
    private List<NewsArticleDTO> latestArticles;
    private PaginatedRes<NewsArticleDTO> allArticles;
    private List<NewsArticleDTO> mostReadArticles;
    private List<NewsCategoryDTO> categories;

    public NewsArticleDTO getFeaturedMain() {
        return featuredMain;
    }

    public void setFeaturedMain(NewsArticleDTO featuredMain) {
        this.featuredMain = featuredMain;
    }

    public List<NewsArticleDTO> getFeaturedSub() {
        return featuredSub;
    }

    public void setFeaturedSub(List<NewsArticleDTO> featuredSub) {
        this.featuredSub = featuredSub;
    }

    public List<NewsArticleDTO> getLatestArticles() {
        return latestArticles;
    }

    public void setLatestArticles(List<NewsArticleDTO> latestArticles) {
        this.latestArticles = latestArticles;
    }

    public PaginatedRes<NewsArticleDTO> getAllArticles() {
        return allArticles;
    }

    public void setAllArticles(PaginatedRes<NewsArticleDTO> allArticles) {
        this.allArticles = allArticles;
    }

    public List<NewsArticleDTO> getMostReadArticles() {
        return mostReadArticles;
    }

    public void setMostReadArticles(List<NewsArticleDTO> mostReadArticles) {
        this.mostReadArticles = mostReadArticles;
    }

    public List<NewsCategoryDTO> getCategories() {
        return categories;
    }

    public void setCategories(List<NewsCategoryDTO> categories) {
        this.categories = categories;
    }
}
