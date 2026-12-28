package com.ioc.internship.dto;

public class NewsStatsDTO {
    private long totalArticles;
    private long newArticlesThisMonth;
    private long publishedArticles;
    private double publishedPercentage;
    private long draftArticles;
    private long hiddenArticles;
    private long totalViews;

    public long getTotalArticles() {
        return totalArticles;
    }

    public void setTotalArticles(long totalArticles) {
        this.totalArticles = totalArticles;
    }

    public long getNewArticlesThisMonth() {
        return newArticlesThisMonth;
    }

    public void setNewArticlesThisMonth(long newArticlesThisMonth) {
        this.newArticlesThisMonth = newArticlesThisMonth;
    }

    public long getPublishedArticles() {
        return publishedArticles;
    }

    public void setPublishedArticles(long publishedArticles) {
        this.publishedArticles = publishedArticles;
    }

    public double getPublishedPercentage() {
        return publishedPercentage;
    }

    public void setPublishedPercentage(double publishedPercentage) {
        this.publishedPercentage = publishedPercentage;
    }

    public long getDraftArticles() {
        return draftArticles;
    }

    public void setDraftArticles(long draftArticles) {
        this.draftArticles = draftArticles;
    }

    public long getHiddenArticles() {
        return hiddenArticles;
    }

    public void setHiddenArticles(long hiddenArticles) {
        this.hiddenArticles = hiddenArticles;
    }

    public long getTotalViews() {
        return totalViews;
    }

    public void setTotalViews(long totalViews) {
        this.totalViews = totalViews;
    }
}
