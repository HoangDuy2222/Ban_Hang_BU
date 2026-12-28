package com.ioc.internship.service.impl;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.dto.ProductDTO;
import com.ioc.internship.dto.PromotionDTO;
import com.ioc.internship.dto.request.PromotionRequestDTO;
import com.ioc.internship.dto.response.PaginatedRes;
import com.ioc.internship.entity.Product;
import com.ioc.internship.entity.Promotion;
import com.ioc.internship.repository.OrderRepository;
import com.ioc.internship.repository.ProductRepository;
import com.ioc.internship.repository.PromotionRepository;
import com.ioc.internship.service.PromotionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class PromotionServiceImpl implements PromotionService {

    @Autowired
    private PromotionRepository promotionRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Override
    public PaginatedRes<PromotionDTO> getPromotions(String keyword, Integer status, String timeStatus, Pageable pageable) {
        String keywordPattern = (keyword != null) ? keyword.trim() : "";
        Page<Promotion> page = promotionRepository.findByFilters(keywordPattern, status, timeStatus, pageable);

        List<PromotionDTO> dtos = page.getContent().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());

        return new PaginatedRes<>(dtos, page.getNumber(), page.getSize(), page.getTotalElements(), page.getTotalPages());
    }

    @Override
    public PromotionDTO getPromotionById(Long id) {
        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.promotion.not.found")));
        return convertToDTO(promotion);
    }

    @Override
    @Transactional
    public PromotionDTO createPromotion(PromotionRequestDTO request) {
        Promotion promotion = new Promotion();
        updateEntityFromRequest(promotion, request);
        promotion = promotionRepository.save(promotion);

        updateProductsWithPromotion(promotion, request.getProductIds());

        return convertToDTO(promotion);
    }

    @Override
    @Transactional
    public PromotionDTO updatePromotion(Long id, PromotionRequestDTO request) {
        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.promotion.not.found")));

        updateEntityFromRequest(promotion, request);
        promotion = promotionRepository.save(promotion);

        updateProductsWithPromotion(promotion, request.getProductIds());

        return convertToDTO(promotion);
    }

    @Override
    @Transactional
    public void deletePromotion(Long id) {
        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.promotion.not.found")));

        List<Product> products = productRepository.findByPromotion_IdPromotion(id);
        for (Product product : products) {
            product.setPromotion(null);
            productRepository.save(product);
        }

        promotionRepository.delete(promotion);
    }

    @Override
    @Transactional
    public PromotionDTO updatePromotionStatus(Long id, Integer status) {
        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.promotion.not.found")));
        promotion.setStatus(status);
        promotion = promotionRepository.save(promotion);
        return convertToDTO(promotion);
    }

    @Override
    public Map<String, Long> getPromotionStats() {
        Map<String, Long> stats = new HashMap<>();
        stats.put(SystemConstants.PROMO_STAT_RUNNING, promotionRepository.countRunningPromotions());
        stats.put(SystemConstants.PROMO_STAT_UPCOMING, promotionRepository.countUpcomingPromotions());
        stats.put(SystemConstants.PROMO_STAT_TOTAL_USED, orderRepository.countOrdersWithDiscount());
        stats.put(SystemConstants.PROMO_STAT_PRODUCTS_WITH_PROMOTION, productRepository.countProductsWithPromotion());
        return stats;
    }

    private void updateEntityFromRequest(Promotion promotion, PromotionRequestDTO request) {
        promotion.setName(request.getName());
        promotion.setImage(request.getImage());
        promotion.setDescription(request.getDescription());
        promotion.setPromotionValue(request.getPromotionValue());
        promotion.setStartDate(request.getStartDate());
        promotion.setEndDate(request.getEndDate());
        if (request.getStatus() != null) {
            promotion.setStatus(request.getStatus());
        } else if (promotion.getStatus() == null) {
            promotion.setStatus(SystemConstants.STATUS_ACTIVE);
        }
    }

    private void updateProductsWithPromotion(Promotion promotion, List<Long> productIds) {
        List<Product> currentProducts = productRepository.findByPromotion_IdPromotion(promotion.getIdPromotion());
        for (Product product : currentProducts) {
            if (productIds == null || !productIds.contains(product.getIdProduct())) {
                product.setPromotion(null);
                productRepository.save(product);
            }
        }

        if (productIds != null && !productIds.isEmpty()) {
            for (Long productId : productIds) {
                Product product = productRepository.findById(productId)
                        .orElseThrow(() -> new RuntimeException(
                                TextBundle.format("err.product.not.found.id", String.valueOf(productId))));
                product.setPromotion(promotion);
                productRepository.save(product);
            }
        }
    }

    private PromotionDTO convertToDTO(Promotion promotion) {
        PromotionDTO dto = new PromotionDTO();
        dto.setIdPromotion(promotion.getIdPromotion());
        dto.setName(promotion.getName());
        dto.setImage(promotion.getImage());
        dto.setDescription(promotion.getDescription());
        dto.setPromotionValue(promotion.getPromotionValue());
        dto.setStartDate(promotion.getStartDate());
        dto.setEndDate(promotion.getEndDate());
        dto.setStatus(promotion.getStatus());

        List<Product> products = productRepository.findByPromotion_IdPromotion(promotion.getIdPromotion());
        dto.setActiveProductsCount(products.size());
        dto.setProductIds(products.stream().map(Product::getIdProduct).collect(Collectors.toList()));

        return dto;
    }

    @Override
    public List<ProductDTO> getAvailableProducts(Long currentPromotionId) {
        List<Product> products = productRepository.findProductsAvailableForPromotion(currentPromotionId);
        return products.stream().map(product -> {
            ProductDTO dto = new ProductDTO();
            dto.setId(product.getIdProduct());
            dto.setName(product.getName());
            dto.setSku(product.getSku());
            return dto;
        }).collect(Collectors.toList());
    }
}
