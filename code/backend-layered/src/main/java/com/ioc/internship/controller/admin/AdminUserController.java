package com.ioc.internship.controller.admin;

import com.ioc.internship.common.base.BaseController;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/admin/users")
public class AdminUserController extends BaseController {

    @GetMapping
    public ResponseEntity<Map<String, Object>> listUsers() {
        // Ví dụ minh họa API danh sách người dùng cho Admin
        return success(java.util.Collections.emptyList());
    }
}
