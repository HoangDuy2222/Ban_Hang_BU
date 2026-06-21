package com.ioc.internship.controller;

import com.ioc.internship.dto.CategoryDTO;
import com.ioc.internship.service.ProductService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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

    @PostMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CategoryDTO> createCategory(
            @RequestBody com.ioc.internship.dto.CategoryRequestDTO requestDTO) {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(productService.createCategory(requestDTO, userId));
    }

    @PutMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CategoryDTO> updateCategory(@PathVariable Long id,
            @RequestBody com.ioc.internship.dto.CategoryRequestDTO requestDTO) {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(productService.updateCategory(id, requestDTO, userId));
    }

    @DeleteMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        productService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }

    private Long getCurrentUserId() {
        try {
            org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder
                    .getContext().getAuthentication();
            if (auth != null && auth.getPrincipal() instanceof com.ioc.internship.security.CustomUserDetails) {
                return ((com.ioc.internship.security.CustomUserDetails) auth.getPrincipal()).getUser().getId();
            }
        } catch (Exception e) {
            // Ignore
        }
        return null;
    }
}
