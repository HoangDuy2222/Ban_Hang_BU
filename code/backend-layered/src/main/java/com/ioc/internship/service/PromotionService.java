package com.ioc.internship.service;

import com.ioc.internship.dto.ProductDTO;
import com.ioc.internship.dto.PromotionDTO;
import com.ioc.internship.dto.request.PromotionRequestDTO;
import com.ioc.internship.dto.response.PaginatedRes;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface PromotionService {
    PaginatedRes<PromotionDTO> getPromotions(String keyword, Integer status, String timeStatus, Pageable pageable);
    PromotionDTO getPromotionById(Long id);
    PromotionDTO createPromotion(PromotionRequestDTO request);
    PromotionDTO updatePromotion(Long id, PromotionRequestDTO request);
    void deletePromotion(Long id);
    PromotionDTO updatePromotionStatus(Long id, Integer status);
    Map<String, Long> getPromotionStats();
    List<ProductDTO> getAvailableProducts(Long currentPromotionId);
}
