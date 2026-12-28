package com.ioc.internship.dto.request;

import jakarta.validation.constraints.NotBlank;

public class NewsCategoryRequestDTO {

    @NotBlank(message = "{err.news.category.name.required}")
    private String name;

    private String badgeTheme;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getBadgeTheme() {
        return badgeTheme;
    }

    public void setBadgeTheme(String badgeTheme) {
        this.badgeTheme = badgeTheme;
    }
}
