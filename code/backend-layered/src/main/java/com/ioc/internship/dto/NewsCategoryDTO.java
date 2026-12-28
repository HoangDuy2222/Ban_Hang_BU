package com.ioc.internship.dto;

public class NewsCategoryDTO {
    private Long id;
    private String name;
    private String slug;
    private String badgeTheme;

    public NewsCategoryDTO() {
    }

    public NewsCategoryDTO(Long id, String name, String slug, String badgeTheme) {
        this.id = id;
        this.name = name;
        this.slug = slug;
        this.badgeTheme = badgeTheme;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getSlug() {
        return slug;
    }

    public void setSlug(String slug) {
        this.slug = slug;
    }

    public String getBadgeTheme() {
        return badgeTheme;
    }

    public void setBadgeTheme(String badgeTheme) {
        this.badgeTheme = badgeTheme;
    }
}
