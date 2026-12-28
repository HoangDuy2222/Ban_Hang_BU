package com.ioc.internship.controller;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.dto.ProductDTO;
import com.ioc.internship.dto.PromotionDTO;
import com.ioc.internship.dto.request.PromotionRequestDTO;
import com.ioc.internship.dto.response.PaginatedRes;
import com.ioc.internship.service.PromotionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping(SystemConstants.API_ADMIN_PROMOTIONS_BASE)
public class AdminPromotionController {

    @Autowired
    private PromotionService promotionService;

    @GetMapping
    public ResponseEntity<PaginatedRes<PromotionDTO>> getPromotions(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer status,
            @RequestParam(required = false) String timeStatus,
            @RequestParam(defaultValue = SystemConstants.DEFAULT_PAGE_ZERO_STR) int page,
            @RequestParam(defaultValue = SystemConstants.DEFAULT_PAGE_SIZE_STR) int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, SystemConstants.SORT_FIELD_ID_PROMOTION));
        return ResponseEntity.ok(promotionService.getPromotions(keyword, status, timeStatus, pageable));
    }

    @GetMapping("/{id:\\d+}")
    public ResponseEntity<PromotionDTO> getPromotionById(@PathVariable Long id) {
        return ResponseEntity.ok(promotionService.getPromotionById(id));
    }

    @PostMapping
    public ResponseEntity<PromotionDTO> createPromotion(@RequestBody PromotionRequestDTO request) {
        return ResponseEntity.ok(promotionService.createPromotion(request));
    }

    @PutMapping("/{id:\\d+}")
    public ResponseEntity<PromotionDTO> updatePromotion(@PathVariable Long id, @RequestBody PromotionRequestDTO request) {
        return ResponseEntity.ok(promotionService.updatePromotion(id, request));
    }

    @DeleteMapping("/{id:\\d+}")
    public ResponseEntity<Void> deletePromotion(@PathVariable Long id) {
        promotionService.deletePromotion(id);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/{id:\\d+}/status")
    public ResponseEntity<PromotionDTO> updatePromotionStatus(@PathVariable Long id, @RequestParam Integer status) {
        return ResponseEntity.ok(promotionService.updatePromotionStatus(id, status));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> getPromotionStats() {
        return ResponseEntity.ok(promotionService.getPromotionStats());
    }

    @GetMapping("/available-products")
    public ResponseEntity<List<ProductDTO>> getAvailableProducts(
            @RequestParam(required = false) Long currentPromotionId) {
        return ResponseEntity.ok(promotionService.getAvailableProducts(currentPromotionId));
    }
}
