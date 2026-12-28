package com.ioc.internship.dto.request;

import jakarta.validation.constraints.NotBlank;

import java.util.List;

public class NewsArticleRequestDTO {

    @NotBlank(message = "{err.news.title.required}")
    private String title;

    private String summary;

    @NotBlank(message = "{err.news.content.required}")
    private String content;

    private String thumbnailUrl;

    private String imageCaption;

    private String medicalNote;

    @NotBlank(message = "{err.news.author.required}")
    private String authorName;

    private String authorAvatar;

    private Long categoryId;

    private List<String> tags;

    private Integer readingMinutes;

    private Boolean isFeatured;

    private Integer status;

    private List<Long> suggestedProductIds;

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public String getThumbnailUrl() {
        return thumbnailUrl;
    }

    public void setThumbnailUrl(String thumbnailUrl) {
        this.thumbnailUrl = thumbnailUrl;
    }

    public String getImageCaption() {
        return imageCaption;
    }

    public void setImageCaption(String imageCaption) {
        this.imageCaption = imageCaption;
    }

    public String getMedicalNote() {
        return medicalNote;
    }

    public void setMedicalNote(String medicalNote) {
        this.medicalNote = medicalNote;
    }

    public String getAuthorName() {
        return authorName;
    }

    public void setAuthorName(String authorName) {
        this.authorName = authorName;
    }

    public String getAuthorAvatar() {
        return authorAvatar;
    }

    public void setAuthorAvatar(String authorAvatar) {
        this.authorAvatar = authorAvatar;
    }

    public Long getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Long categoryId) {
        this.categoryId = categoryId;
    }

    public List<String> getTags() {
        return tags;
    }

    public void setTags(List<String> tags) {
        this.tags = tags;
    }

    public Integer getReadingMinutes() {
        return readingMinutes;
    }

    public void setReadingMinutes(Integer readingMinutes) {
        this.readingMinutes = readingMinutes;
    }

    public Boolean getIsFeatured() {
        return isFeatured;
    }

    public void setIsFeatured(Boolean isFeatured) {
        this.isFeatured = isFeatured;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public List<Long> getSuggestedProductIds() {
        return suggestedProductIds;
    }

    public void setSuggestedProductIds(List<Long> suggestedProductIds) {
        this.suggestedProductIds = suggestedProductIds;
    }
}
