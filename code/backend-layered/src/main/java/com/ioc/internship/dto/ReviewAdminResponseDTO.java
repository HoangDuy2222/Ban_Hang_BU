package com.ioc.internship.dto;

import jakarta.validation.constraints.NotBlank;

public class ReviewAdminResponseDTO {

    @NotBlank(message = "{err.review.admin.response.required}")
    private String adminResponse;

    public String getAdminResponse() {
        return adminResponse;
    }

    public void setAdminResponse(String adminResponse) {
        this.adminResponse = adminResponse;
    }
}
