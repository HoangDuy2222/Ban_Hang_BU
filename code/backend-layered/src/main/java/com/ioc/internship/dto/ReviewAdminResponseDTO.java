package com.ioc.internship.dto;

import jakarta.validation.constraints.NotBlank;

public class ReviewAdminResponseDTO {
    
    @NotBlank(message = "Nội dung phản hồi không được trống")
    private String adminResponse;

    public String getAdminResponse() {
        return adminResponse;
    }

    public void setAdminResponse(String adminResponse) {
        this.adminResponse = adminResponse;
    }
}
