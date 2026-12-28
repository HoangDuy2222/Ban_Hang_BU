package com.ioc.internship.dto;

import com.ioc.internship.common.constants.SystemConstants;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class CreateReviewRequestDTO {

    @NotNull(message = "{err.review.order.detail.required}")
    private Long idOrderDetail;

    @NotNull(message = "{err.review.star.required}")
    @Min(value = SystemConstants.MIN_STAR, message = "{err.review.star.min}")
    @Max(value = SystemConstants.MAX_STAR, message = "{err.review.star.max}")
    private Integer star;

    @NotBlank(message = "{err.review.comment.required}")
    private String comment;

    public Long getIdOrderDetail() {
        return idOrderDetail;
    }

    public void setIdOrderDetail(Long idOrderDetail) {
        this.idOrderDetail = idOrderDetail;
    }

    public Integer getStar() {
        return star;
    }

    public void setStar(Integer star) {
        this.star = star;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }
}
