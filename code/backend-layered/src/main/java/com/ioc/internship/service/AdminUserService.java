package com.ioc.internship.service;

import com.ioc.internship.dto.request.CreateUserRequest;
import com.ioc.internship.dto.request.UpdateUserStatusRequest;
import com.ioc.internship.dto.request.UpdateUserRequest;
import com.ioc.internship.dto.response.UserManagementDto;

import java.util.List;

public interface AdminUserService {
    List<UserManagementDto> getAllUsers() throws Exception;
    UserManagementDto createUser(CreateUserRequest request) throws Exception;
    UserManagementDto updateUser(Long id, UpdateUserRequest request) throws Exception;
    void updateUserStatus(Long id, UpdateUserStatusRequest request) throws Exception;
    void deleteUser(Long id) throws Exception;
}
