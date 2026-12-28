package com.ioc.internship.controller;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.dto.CategoryDTO;
import com.ioc.internship.dto.CategoryRequestDTO;
import com.ioc.internship.security.CustomUserDetails;
import com.ioc.internship.service.ProductService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping(SystemConstants.API_CATEGORIES_BASE)
public class CategoryController {

    private final ProductService productService;

    public CategoryController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public ResponseEntity<Map<String, List<CategoryDTO>>> getCategories() {
        List<CategoryDTO> categories = productService.getCategories();
        Map<String, List<CategoryDTO>> response = new HashMap<>();
        response.put(SystemConstants.KEY_ITEMS, categories);
        return ResponseEntity.ok(response);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CategoryDTO> createCategory(@RequestBody CategoryRequestDTO requestDTO) {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(productService.createCategory(requestDTO, userId));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CategoryDTO> updateCategory(
            @PathVariable Long id,
            @RequestBody CategoryRequestDTO requestDTO) {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(productService.updateCategory(id, requestDTO, userId));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        productService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }

    private Long getCurrentUserId() {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.getPrincipal() instanceof CustomUserDetails userDetails) {
                return userDetails.getUser().getId();
            }
        } catch (Exception ignored) {
        }
        return null;
    }
}
