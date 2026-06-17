package com.ioc.internship.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class CreateReviewRequestDTO {

    @NotNull(message = "Id sản phẩm không được trống")
    private Long idProduct;

    @NotNull(message = "Số sao không được trống")
    @Min(value = 1, message = "Số sao tối thiểu là 1")
    @Max(value = 5, message = "Số sao tối đa là 5")
    private Integer star;

    @NotBlank(message = "Bình luận không được trống")
    private String comment;

    // Getters and Setters
    public Long getIdProduct() { return idProduct; }
    public void setIdProduct(Long idProduct) { this.idProduct = idProduct; }

    public Integer getStar() { return star; }
    public void setStar(Integer star) { this.star = star; }

    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }
}
