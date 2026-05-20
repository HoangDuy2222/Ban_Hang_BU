package com.ioc.internship.controller.student;

import com.ioc.internship.common.base.BaseController;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/student/projects")
public class StudentProjectController extends BaseController {

    @GetMapping
    public ResponseEntity<Map<String, Object>> listMyProjects() {
        // Ví dụ minh họa API danh sách dự án cho sinh viên/khách hàng
        return success(java.util.Collections.emptyList());
    }
}
