package com.ioc.internship.entity;

import com.ioc.internship.common.constants.SystemConstants;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "news_categories")
public class NewsCategory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_news_category")
    private Long idNewsCategory;

    @Column(name = "name", nullable = false, length = 150)
    private String name;

    @Column(name = "slug", nullable = false, unique = true, length = 180)
    private String slug;

    @Column(name = "badge_theme", length = 50)
    private String badgeTheme = SystemConstants.NEWS_BADGE_BLUE;

    @Column(name = "status")
    private Integer status = SystemConstants.STATUS_ACTIVE;

    @Column(name = "create_date", updatable = false)
    private LocalDateTime createDate;

    @PrePersist
    protected void onCreate() {
        if (this.createDate == null) {
            this.createDate = LocalDateTime.now();
        }
    }

    public Long getIdNewsCategory() {
        return idNewsCategory;
    }

    public void setIdNewsCategory(Long idNewsCategory) {
        this.idNewsCategory = idNewsCategory;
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

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public LocalDateTime getCreateDate() {
        return createDate;
    }

    public void setCreateDate(LocalDateTime createDate) {
        this.createDate = createDate;
    }
}
