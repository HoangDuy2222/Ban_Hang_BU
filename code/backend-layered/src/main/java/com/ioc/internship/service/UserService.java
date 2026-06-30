package com.ioc.internship.service;



import com.ioc.internship.dto.request.UserLoginSdi;
import com.ioc.internship.dto.request.UserRegisterSdi;
import com.ioc.internship.dto.response.UserLoginSdo;

public interface UserService {
    UserLoginSdo register(UserRegisterSdi request) throws Exception;

    UserLoginSdo login(UserLoginSdi request) throws Exception;

    void forgotPassword(String email) throws Exception;

    void validateResetToken(String token) throws Exception;

    void resetPassword(String token, String newPassword) throws Exception;
}
