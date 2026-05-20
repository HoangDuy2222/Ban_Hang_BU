package com.ioc.internship.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class UserCreateReq {
    @NotBlank(message = "{err.email.required}")
    @Email(message = "{err.email.invalid}")
    private String email;

    @NotBlank(message = "{err.password.required}")
    private String password;

    private String fullName;

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
}
