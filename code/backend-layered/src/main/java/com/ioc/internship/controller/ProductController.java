package com.ioc.internship.controller;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.dto.FeaturedHomeResponseDTO;
import com.ioc.internship.dto.ProductDTO;
import com.ioc.internship.dto.ProductRequestDTO;
import com.ioc.internship.dto.ProductsPageResponseDTO;
import com.ioc.internship.dto.UnitDTO;
import com.ioc.internship.security.CustomUserDetails;
import com.ioc.internship.service.ProductService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping(SystemConstants.API_PRODUCTS_BASE)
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
            @RequestParam(required = false, defaultValue = SystemConstants.DEFAULT_PAGE_ONE_STR) Integer page,
            @RequestParam(required = false, defaultValue = SystemConstants.DEFAULT_PRODUCT_PAGE_SIZE_STR) Integer pageSize,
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
    public ResponseEntity<List<UnitDTO>> getUnits() {
        return ResponseEntity.ok(productService.getUnits());
    }

    @PostMapping("/units")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UnitDTO> createUnit(@RequestBody Map<String, String> body) {
        String name = body.get(SystemConstants.KEY_NAME);
        if (name == null || name.trim().isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(productService.createUnit(name.trim()));
    }

    @DeleteMapping("/units/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteUnit(@PathVariable Long id) {
        try {
            productService.deleteUnit(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @GetMapping("/origins")
    public ResponseEntity<List<String>> getOrigins() {
        return ResponseEntity.ok(productService.getOrigins());
    }

    @GetMapping("/{slug:.+}")
    public ResponseEntity<ProductDTO> getProductBySlug(@PathVariable String slug) {
        ProductDTO product = productService.getProductBySlug(slug);
        if (product == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(product);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProductDTO> createProduct(@RequestBody ProductRequestDTO requestDTO) {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(productService.createProduct(requestDTO, userId));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProductDTO> updateProduct(
            @PathVariable Long id,
            @RequestBody ProductRequestDTO requestDTO) {
        Long userId = getCurrentUserId();
        return ResponseEntity.ok(productService.updateProduct(id, requestDTO, userId));
    }

    @PatchMapping("/{id}/selling-price")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> updateSellingPrice(
            @PathVariable Long id,
            @RequestBody Map<String, BigDecimal> body) {
        BigDecimal sellingPrice = body.get(SystemConstants.KEY_SELLING_PRICE);
        if (sellingPrice == null || sellingPrice.compareTo(BigDecimal.ZERO) <= 0) {
            return ResponseEntity.badRequest().build();
        }
        productService.updateSellingPrice(id, sellingPrice);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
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
