package com.ioc.internship.controller;

import com.ioc.internship.dto.CategoryDTO;
import com.ioc.internship.service.ProductService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/categories")
public class CategoryController {

    private final ProductService productService;

    public CategoryController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public ResponseEntity<Map<String, List<CategoryDTO>>> getCategories() {
        List<CategoryDTO> categories = productService.getCategories();
        Map<String, List<CategoryDTO>> response = new HashMap<>();
        response.put("items", categories);
        return ResponseEntity.ok(response);
    }
}
