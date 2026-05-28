package com.ioc.internship.dto;

import java.time.LocalDateTime;

public class ReviewDTO {
    private Long idReview;
    private String authorName;
    private Integer star;
    private String comment;
    private String createdDate;
    private Boolean isVerified = true;

    // Getters and Setters
    public Long getIdReview() { return idReview; }
    public void setIdReview(Long idReview) { this.idReview = idReview; }

    public String getAuthorName() { return authorName; }
    public void setAuthorName(String authorName) { this.authorName = authorName; }

    public Integer getStar() { return star; }
    public void setStar(Integer star) { this.star = star; }

    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }

    public String getCreatedDate() { return createdDate; }
    public void setCreatedDate(String createdDate) { this.createdDate = createdDate; }

    public Boolean getIsVerified() { return isVerified; }
    public void setIsVerified(Boolean isVerified) { this.isVerified = isVerified; }
}
