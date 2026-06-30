package com.ioc.internship.controller;

import com.ioc.internship.dto.FeaturedHomeResponseDTO;
import com.ioc.internship.dto.ProductsPageResponseDTO;
import com.ioc.internship.service.ProductService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping("/featured")
    public ResponseEntity<FeaturedHomeResponseDTO> getFeaturedHome() {
        return ResponseEntity.ok(productService.getFeaturedHome());
    }

    @GetMapping
    public ResponseEntity<ProductsPageResponseDTO> getProducts(
            @RequestParam(required = false, defaultValue = "1") Integer page,
            @RequestParam(required = false, defaultValue = "8") Integer pageSize,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) List<String> brands,
            @RequestParam(required = false) List<String> origins,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) String sortBy) {
        return ResponseEntity.ok(productService.getProducts(page, pageSize, keyword, categoryId, brands, origins,
                minPrice, maxPrice, sortBy));
    }

    @GetMapping("/brands")
    public ResponseEntity<List<String>> getBrands() {
        return ResponseEntity.ok(productService.getBrands());
    }

    @GetMapping("/units")
    public ResponseEntity<List<com.ioc.internship.dto.UnitDTO>> getUnits() {
        return ResponseEntity.ok(productService.getUnits());
    }

    @PostMapping("/units")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<com.ioc.internship.dto.UnitDTO> createUnit(@RequestBody Map<String, String> body) {
        String name = body.get("name");
        if (name == null || name.trim().isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(productService.createUnit(name.trim()));
    }

    @DeleteMapping("/units/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteUnit(@PathVariable Long id) {
        try {
            productService.deleteUnit(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/origins")
    public ResponseEntity<List<String>> getOrigins() {
        return ResponseEntity.ok(productService.getOrigins());
    }

    @GetMapping("/{slug:.+}")
    public ResponseEntity<com.ioc.internship.dto.ProductDTO> getProductBySlug(@PathVariable String slug) {
        com.ioc.internship.dto.ProductDTO product = productService.getProductBySlug(slug);
        if (product == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(product);
    }

    @PostMapping
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<com.ioc.internship.dto.ProductDTO> createProduct(
            @RequestBody com.ioc.internship.dto.ProductRequestDTO requestDTO) {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(productService.createProduct(requestDTO, userId));
    }

    @PutMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<com.ioc.internship.dto.ProductDTO> updateProduct(@PathVariable Long id,
            @RequestBody com.ioc.internship.dto.ProductRequestDTO requestDTO) {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(productService.updateProduct(id, requestDTO, userId));
    }

    @PatchMapping("/{id}/selling-price")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> updateSellingPrice(@PathVariable Long id,
            @RequestBody Map<String, java.math.BigDecimal> body) {
        java.math.BigDecimal sellingPrice = body.get("sellingPrice");
        if (sellingPrice == null || sellingPrice.compareTo(java.math.BigDecimal.ZERO) <= 0) {
            return ResponseEntity.badRequest().build();
        }
        productService.updateSellingPrice(id, sellingPrice);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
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
