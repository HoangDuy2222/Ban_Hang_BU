package com.ioc.internship.repository.custom;

import com.ioc.internship.entity.User;
import java.util.List;

public interface UserRepositoryCustom {
    List<User> findUsersWithComplexQuery(String role, String keyword);
}
