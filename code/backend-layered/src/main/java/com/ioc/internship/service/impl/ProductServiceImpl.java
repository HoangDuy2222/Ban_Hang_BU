package com.ioc.internship.service.impl;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.common.utils.SlugUtils;
import com.ioc.internship.dto.*;
import com.ioc.internship.dto.inventory.ImportStockRequestDTO;
import com.ioc.internship.entity.*;
import com.ioc.internship.repository.*;
import com.ioc.internship.service.InventoryService;
import com.ioc.internship.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ProductServiceImpl implements ProductService {

    private static final BigDecimal ONE_HUNDRED = BigDecimal.valueOf(100);

    @Value("${app.review.editable-days:3}")
    private int reviewEditableDays;

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ReviewRepository reviewRepository;
    private final OrderDetailRepository orderDetailRepository;
    private final UserRepository userRepository;
    private final PromotionRepository promotionRepository;
    private final UnitRepository unitRepository;
    private final PriceListRepository priceListRepository;
    private final ProductImageRepository productImageRepository;

    @Autowired
    @Lazy
    private InventoryService inventoryService;

    public ProductServiceImpl(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            ReviewRepository reviewRepository,
            OrderDetailRepository orderDetailRepository,
            UserRepository userRepository,
            PromotionRepository promotionRepository,
            UnitRepository unitRepository,
            PriceListRepository priceListRepository,
            ProductImageRepository productImageRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.reviewRepository = reviewRepository;
        this.orderDetailRepository = orderDetailRepository;
        this.userRepository = userRepository;
        this.promotionRepository = promotionRepository;
        this.unitRepository = unitRepository;
        this.priceListRepository = priceListRepository;
        this.productImageRepository = productImageRepository;
    }

    @Override
    public FeaturedHomeResponseDTO getFeaturedHome() {
        FeaturedHomeResponseDTO response = new FeaturedHomeResponseDTO();

        List<Promotion> activePromotions = promotionRepository.findActivePromotions(LocalDateTime.now());
        if (!activePromotions.isEmpty()) {
            Promotion activePromo = activePromotions.get(0);
            HomeBannerDTO banner = new HomeBannerDTO();
            banner.setTag(activePromo.getName());
            banner.setTitle(activePromo.getDescription());
            response.setBanner(banner);
            response.setFlashSaleEndsAt(activePromo.getEndDate() != null ? activePromo.getEndDate().toString() : null);
        } else {
            response.setBanner(null);
            response.setFlashSaleEndsAt(null);
        }

        response.setCategories(getCategories());

        Pageable featuredLimit = PageRequest.of(0, SystemConstants.FEATURED_HOME_LIMIT);

        List<ProductDTO> flashSales = productRepository.findFlashSales(LocalDateTime.now(), featuredLimit)
                .stream().map(p -> mapToDTO(p, false)).collect(Collectors.toList());
        response.setFlashSale(flashSales);

        List<ProductDTO> hotDeals = productRepository.findHotDeals(featuredLimit)
                .stream().map(p -> mapToDTO(p, false)).collect(Collectors.toList());
        response.setHotDeals(hotDeals);

        List<ProductDTO> wholesales = productRepository.findWholesales(featuredLimit)
                .stream().map(p -> mapToDTO(p, false)).collect(Collectors.toList());
        response.setWholesale(wholesales);

        List<ProductDTO> products = productRepository.findFeaturedProducts(featuredLimit)
                .stream().map(p -> mapToDTO(p, false)).collect(Collectors.toList());
        response.setProducts(products);

        response.setTotalProducts((int) productRepository.count());

        return response;
    }

    @Override
    public ProductsPageResponseDTO getProducts(
            Integer page,
            Integer pageSize,
            String keyword,
            Long categoryId,
            List<String> brands,
            List<String> origins,
            Double minPrice,
            Double maxPrice,
            String sortBy) {
        int pageIndex = (page != null && page > 0) ? page - 1 : 0;
        int size = (pageSize != null && pageSize > 0) ? pageSize : SystemConstants.DEFAULT_PRODUCT_PAGE_SIZE;

        String validKeyword = (keyword != null && !keyword.trim().isEmpty()) ? keyword.trim() : null;
        String keywordPattern = validKeyword == null
                ? null
                : "%" + validKeyword.toLowerCase(Locale.ROOT) + "%";
        List<String> validBrands = (brands != null && !brands.isEmpty()) ? brands : null;
        List<String> validOrigins = (origins != null && !origins.isEmpty()) ? origins : null;

        Pageable pageable = PageRequest.of(pageIndex, size);
        Page<Product> productPage;

        LocalDateTime now = LocalDateTime.now();
        if (SystemConstants.SORT_PRICE_ASC.equalsIgnoreCase(sortBy)) {
            productPage = productRepository.findProductsWithFiltersSortByPriceAsc(keywordPattern, categoryId,
                    validBrands, validOrigins, minPrice, maxPrice, now, pageable);
        } else if (SystemConstants.SORT_PRICE_DESC.equalsIgnoreCase(sortBy)) {
            productPage = productRepository.findProductsWithFiltersSortByPriceDesc(keywordPattern, categoryId,
                    validBrands, validOrigins, minPrice, maxPrice, now, pageable);
        } else {
            productPage = productRepository.findProductsWithFilters(keywordPattern, categoryId, validBrands,
                    validOrigins, minPrice, maxPrice, now, pageable);
        }

        ProductsPageResponseDTO response = new ProductsPageResponseDTO();
        response.setItems(productPage.getContent().stream().map(p -> mapToDTO(p, false)).collect(Collectors.toList()));
        response.setTotal(productPage.getTotalElements());
        response.setPage(pageIndex + 1);
        response.setPageSize(size);
        response.setTotalPages(productPage.getTotalPages());

        return response;
    }

    @Override
    public List<CategoryDTO> getCategories() {
        List<Object[]> counts = productRepository.countProductsByCategory();
        Map<Long, Long> countMap = new HashMap<>();
        for (Object[] row : counts) {
            if (row[0] != null && row[1] != null) {
                countMap.put((Long) row[0], (Long) row[1]);
            }
        }

        List<CategoryDTO> dtos = categoryRepository.findAll().stream().map(c -> {
            CategoryDTO dto = mapToCategoryDTO(c);
            dto.setProductCount(countMap.getOrDefault(c.getIdCategory(), 0L));
            return dto;
        }).collect(Collectors.toList());

        for (CategoryDTO parent : dtos) {
            if (parent.getParentId() == null) {
                long childrenSum = dtos.stream()
                        .filter(child -> parent.getId().equals(child.getParentId()))
                        .mapToLong(CategoryDTO::getProductCount)
                        .sum();
                parent.setProductCount(parent.getProductCount() + childrenSum);
            }
        }

        return dtos;
    }

    @Override
    public List<UnitDTO> getUnits() {
        List<Object[]> counts = productRepository.countProductsByUnit();
        Map<Long, Long> countMap = new HashMap<>();
        for (Object[] row : counts) {
            if (row[0] != null && row[1] != null) {
                countMap.put((Long) row[0], (Long) row[1]);
            }
        }

        return unitRepository.findAll().stream()
                .map(u -> new UnitDTO(u.getIdUnit(), u.getName(), countMap.getOrDefault(u.getIdUnit(), 0L) > 0))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public UnitDTO createUnit(String name) {
        List<Unit> existing = unitRepository.findAll().stream()
                .filter(u -> u.getName().equalsIgnoreCase(name))
                .collect(Collectors.toList());
        if (!existing.isEmpty()) {
            Long existingId = existing.get(0).getIdUnit();
            return new UnitDTO(existingId, existing.get(0).getName(), productRepository.existsByUnit_IdUnit(existingId));
        }

        Unit unit = new Unit();
        unit.setName(name);
        unit = unitRepository.save(unit);
        return new UnitDTO(unit.getIdUnit(), unit.getName());
    }

    @Override
    @Transactional
    public void deleteUnit(Long id) {
        if (productRepository.existsByUnit_IdUnit(id)) {
            throw new RuntimeException(TextBundle.getText("err.unit.in.use"));
        }
        if (unitRepository.existsById(id)) {
            unitRepository.deleteById(id);
        }
    }

    @Override
    public List<String> getBrands() {
        return productRepository.findDistinctBrands();
    }

    @Override
    public List<String> getOrigins() {
        return productRepository.findDistinctOrigins();
    }

    @Override
    public ProductDTO getProductBySlug(String slug) {
        if (slug == null || slug.isEmpty()) {
            return null;
        }
        try {
            int lastDashIndex = slug.lastIndexOf('-');
            if (lastDashIndex == -1) {
                return null;
            }

            String idStr = slug.substring(lastDashIndex + 1).trim();
            Long id = Long.parseLong(idStr);
            Product product = productRepository.findById(id).orElse(null);
            if (product != null) {
                return mapToDTO(product);
            }
        } catch (Exception ignored) {
        }
        return null;
    }

    @Override
    @Transactional
    public ProductDTO createProduct(ProductRequestDTO requestDTO, Long userId) {
        Product product = new Product();
        mapRequestToEntity(requestDTO, product, false);
        product.setQuantity(0);
        product.setCreateBy(userId);
        Product savedProduct = productRepository.save(product);
        saveImagesAndPriceLists(requestDTO, savedProduct);

        if (requestDTO.getQuantity() != null && requestDTO.getQuantity() > 0 && requestDTO.getImportPrice() != null) {
            ImportStockRequestDTO importReq = new ImportStockRequestDTO();
            importReq.setProductId(savedProduct.getIdProduct());
            importReq.setQuantity(requestDTO.getQuantity());
            importReq.setImportPrice(requestDTO.getImportPrice());
            importReq.setNote(TextBundle.getText("note.product.init"));
            inventoryService.addStock(importReq, userId);
        }

        savedProduct = productRepository.findById(savedProduct.getIdProduct()).orElse(savedProduct);
        return mapToDTO(savedProduct);
    }

    @Override
    @Transactional
    public ProductDTO updateProduct(Long id, ProductRequestDTO requestDTO, Long userId) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.product.not.found")));
        mapRequestToEntity(requestDTO, product, true);
        product.setUpdateBy(userId);

        productImageRepository.deleteByProduct_IdProduct(id);
        priceListRepository.deleteByProduct_IdProduct(id);

        product.setImages(null);
        product.setPriceLists(null);

        Product savedProduct = productRepository.save(product);
        saveImagesAndPriceLists(requestDTO, savedProduct);
        return mapToDTO(savedProduct);
    }

    @Override
    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.product.not.found")));
        productRepository.delete(product);
    }

    private void mapRequestToEntity(ProductRequestDTO requestDTO, Product product, boolean isUpdate) {
        product.setName(requestDTO.getName());
        product.setSku(requestDTO.getSku());
        product.setBrand(requestDTO.getBrand());
        product.setPrice(requestDTO.getPrice());
        if (!isUpdate) {
            product.setQuantity(requestDTO.getQuantity());
        }
        product.setDescription(requestDTO.getDescription());
        product.setDetail(requestDTO.getDetail());
        product.setVideoUrl(requestDTO.getVideoUrl());
        product.setOrigin(requestDTO.getOrigin());
        if (requestDTO.getStatus() != null) {
            product.setStatus(requestDTO.getStatus());
        }

        if (requestDTO.getCategoryId() != null) {
            Category category = categoryRepository.findById(requestDTO.getCategoryId()).orElse(null);
            if (category != null && categoryRepository.existsByParentId(category.getIdCategory())) {
                throw new RuntimeException(TextBundle.getText("err.parent.category.direct"));
            }
            product.setCategory(category);
        }
        if (requestDTO.getUnitId() != null) {
            Unit unit = unitRepository.findById(requestDTO.getUnitId()).orElse(null);
            product.setUnit(unit);
        }
    }

    private void saveImagesAndPriceLists(ProductRequestDTO requestDTO, Product product) {
        if (requestDTO.getImages() != null) {
            List<ProductImage> images = requestDTO.getImages().stream().map(url -> {
                ProductImage img = new ProductImage();
                img.setUrlImage(url);
                img.setProduct(product);
                return img;
            }).collect(Collectors.toList());
            productImageRepository.saveAll(images);
        }

        if (requestDTO.getPriceLists() != null) {
            List<PriceList> priceLists = requestDTO.getPriceLists().stream().map(plDto -> {
                PriceList pl = new PriceList();
                pl.setPriceType(plDto.getPriceType());
                pl.setSellingPrice(plDto.getSellingPrice());
                pl.setMinQuantity(plDto.getMinQuantity());
                pl.setMaxQuantity(plDto.getMaxQuantity());
                pl.setProduct(product);
                return pl;
            }).collect(Collectors.toList());
            priceListRepository.saveAll(priceLists);
        }
    }

    private ProductDTO mapToDTO(Product product) {
        return mapToDTO(product, true);
    }

    private ProductDTO mapToDTO(Product product, boolean deep) {
        ProductDTO dto = new ProductDTO();
        dto.setId(product.getIdProduct());
        dto.setSlug(SlugUtils.toProductSlug(product));
        dto.setName(product.getName());
        dto.setSku(product.getSku());

        if (product.getCategory() != null) {
            dto.setCategoryId(product.getCategory().getIdCategory());
            dto.setCategoryName(product.getCategory().getName());
        }

        dto.setBrand(product.getBrand());
        dto.setPrice(product.getPrice());
        BigDecimal calculatedPromotionPrice = product.getCalculatedPromotionPrice();
        dto.setPromotionPrice(calculatedPromotionPrice);
        dto.setQuantity(product.getQuantity());

        dto.setOrigin(product.getOrigin());
        if (product.getUnit() != null) {
            dto.setUnitId(product.getUnit().getIdUnit());
            dto.setUnitName(product.getUnit().getName());
        } else {
            dto.setUnitName(TextBundle.getText("label.unit.default"));
        }
        dto.setDescription(product.getDescription());
        dto.setDetail(product.getDetail());
        dto.setVideoUrl(product.getVideoUrl());

        if (product.getImages() != null && !product.getImages().isEmpty()) {
            dto.setImageUrl(product.getImages().get(0).getUrlImage());
            dto.setImageUrls(product.getImages().stream().map(ProductImage::getUrlImage).collect(Collectors.toList()));
        }

        dto.setStatus(product.getStatus());
        dto.setFeatured(product.getStar() != null && product.getStar() >= SystemConstants.FEATURED_MIN_STAR);
        dto.setFlashSale(calculatedPromotionPrice != null && calculatedPromotionPrice.compareTo(product.getPrice()) < 0);
        dto.setHotDeal(product.getStar() != null && product.getStar() == SystemConstants.MAX_STAR);
        dto.setWholesale(product.getPriceLists() != null && !product.getPriceLists().isEmpty());

        Long quantitySoldVal = orderDetailRepository.sumQuantitySoldByProductId(product.getIdProduct());
        long quantitySold = quantitySoldVal != null ? quantitySoldVal : 0L;
        int remainingStock = product.getQuantity() != null ? product.getQuantity() : 0;
        long totalStock = quantitySold + remainingStock;
        int soldPercent = totalStock > 0 ? (int) ((quantitySold * 100) / totalStock) : 0;
        dto.setSoldPercent(soldPercent);

        if (product.getPriceLists() != null) {
            dto.setPriceTiers(product.getPriceLists().stream()
                    .map(this::mapToPriceTierDTO)
                    .collect(Collectors.toList()));
        }

        if (product.getPromotion() != null) {
            Promotion p = product.getPromotion();
            LocalDateTime now = LocalDateTime.now();
            if ((p.getStartDate() == null || p.getStartDate().isBefore(now))
                    && (p.getEndDate() == null || p.getEndDate().isAfter(now))
                    && p.getStatus() != null && p.getStatus() == SystemConstants.STATUS_ACTIVE) {
                PromotionDTO pDto = new PromotionDTO();
                pDto.setIdPromotion(p.getIdPromotion());
                pDto.setName(p.getName());
                pDto.setDescription(p.getDescription());
                pDto.setPromotionValue(p.getPromotionValue());
                pDto.setStartDate(p.getStartDate());
                pDto.setEndDate(p.getEndDate());
                pDto.setImage(p.getImage());
                pDto.setStatus(p.getStatus());

                dto.setPromotions(Collections.singletonList(pDto));
            }
        }

        if (deep) {
            List<Review> dbReviews = reviewRepository
                    .findByOrderDetail_Product_IdProductOrderByCreatedDateDesc(product.getIdProduct());
            List<ReviewDTO> reviewDTOs = dbReviews.stream().map(this::mapToReviewDTO).collect(Collectors.toList());

            dto.setReviewCount(reviewDTOs.size());
            Double avg = reviewRepository.getAverageStarForProduct(product.getIdProduct());
            dto.setStar(avg != null ? (int) Math.round(avg) : 0);

            Map<Integer, Integer> breakdown = new HashMap<>();
            for (int i = SystemConstants.MIN_STAR; i <= SystemConstants.MAX_STAR; i++) {
                breakdown.put(i, 0);
            }

            if (!reviewDTOs.isEmpty()) {
                List<Object[]> rows = reviewRepository.getRatingBreakdownForProduct(product.getIdProduct());
                long total = reviewDTOs.size();
                for (Object[] row : rows) {
                    Integer star = (Integer) row[0];
                    Long count = (Long) row[1];
                    int pct = total > 0 ? (int) Math.round((count.doubleValue() / total) * 100.0) : 0;
                    breakdown.put(star, pct);
                }
            }
            dto.setRatingBreakdown(breakdown);
            dto.setReviews(reviewDTOs);

            if (product.getCategory() != null) {
                Pageable relatedFetchLimit = PageRequest.of(0, SystemConstants.RELATED_PRODUCTS_FETCH_LIMIT);
                List<Product> related = productRepository
                        .findByCategory_IdCategory(product.getCategory().getIdCategory(), relatedFetchLimit)
                        .getContent().stream()
                        .filter(p -> !p.getIdProduct().equals(product.getIdProduct()))
                        .limit(SystemConstants.RELATED_PRODUCTS_LIMIT)
                        .collect(Collectors.toList());
                dto.setRelatedProducts(related.stream().map(p -> this.mapToDTO(p, false)).collect(Collectors.toList()));
            } else {
                dto.setRelatedProducts(Collections.emptyList());
            }
        }

        return dto;
    }

    @Override
    @Transactional
    public CategoryDTO createCategory(CategoryRequestDTO requestDTO, Long userId) {
        Category category = new Category();
        category.setName(requestDTO.getName());
        category.setParentId(requestDTO.getParentId());
        category.setImage(requestDTO.getImage());
        category.setDescription(requestDTO.getDescription());
        category.setCreateBy(userId);
        category.setStatus(SystemConstants.STATUS_ACTIVE);
        Category saved = categoryRepository.save(category);
        return mapToCategoryDTO(saved);
    }

    @Override
    @Transactional
    public CategoryDTO updateCategory(Long id, CategoryRequestDTO requestDTO, Long userId) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        TextBundle.format("err.category.not.found.id", String.valueOf(id))));
        category.setName(requestDTO.getName());
        category.setParentId(requestDTO.getParentId());
        category.setImage(requestDTO.getImage());
        category.setDescription(requestDTO.getDescription());
        category.setUpdateBy(userId);
        Category saved = categoryRepository.save(category);
        return mapToCategoryDTO(saved);
    }

    @Override
    @Transactional
    public void deleteCategory(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new RuntimeException(TextBundle.format("err.category.not.found.id", String.valueOf(id)));
        }
        categoryRepository.deleteById(id);
    }

    private ReviewDTO mapToReviewDTO(Review review) {
        ReviewDTO dto = new ReviewDTO();
        dto.setIdReview(review.getIdReview());
        dto.setAuthorName(review.getUser() != null
                ? review.getUser().getFullName()
                : TextBundle.getText("label.default.customer"));
        dto.setStar(review.getStar());
        dto.setComment(review.getComment());

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern(TextBundle.getText("format.review.date"));
        dto.setCreatedDate(review.getCreatedDate() != null
                ? review.getCreatedDate().format(formatter)
                : TextBundle.getText("label.time.recent"));
        dto.setIsVerified(true);

        dto.setAdminResponse(review.getAdminResponse());
        dto.setStatus(review.getStatus());
        dto.setResponseDate(review.getResponseDate() != null ? review.getResponseDate().format(formatter) : null);

        dto.setUserId(review.getUser() != null ? review.getUser().getId() : null);
        dto.setOrderDetailId(review.getOrderDetail() != null ? review.getOrderDetail().getIdOrderDetail() : null);

        if (review.getOrderDetail() != null
                && review.getOrderDetail().getOrder() != null
                && review.getOrderDetail().getOrder().getStatusDate() != null) {
            LocalDateTime threshold = review.getOrderDetail().getOrder().getStatusDate().plusDays(reviewEditableDays);
            LocalDateTime now = LocalDateTime.now();
            dto.setIsEditable(now.isBefore(threshold) || now.isEqual(threshold));
        } else {
            dto.setIsEditable(false);
        }

        return dto;
    }

    private CategoryDTO mapToCategoryDTO(Category category) {
        CategoryDTO dto = new CategoryDTO();
        dto.setId(category.getIdCategory());
        dto.setName(category.getName());
        dto.setSlug(SlugUtils.toSlug(category.getName()));
        dto.setImage(category.getImage());
        dto.setDescription(category.getDescription());
        dto.setParentId(category.getParentId());
        return dto;
    }

    private PriceTierDTO mapToPriceTierDTO(PriceList priceList) {
        PriceTierDTO dto = new PriceTierDTO();
        dto.setPriceType(priceList.getPriceType());

        BigDecimal sellingPrice = priceList.getSellingPrice();
        Product product = priceList.getProduct();
        if (product != null) {
            BigDecimal promoValue = product.getActivePromotionValue();
            if (promoValue != null && promoValue.compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal multiplier = ONE_HUNDRED.subtract(promoValue);
                sellingPrice = sellingPrice.multiply(multiplier).divide(ONE_HUNDRED, 2, RoundingMode.HALF_UP);
            }
        }

        dto.setSellingPrice(sellingPrice);
        dto.setMinQuantity(priceList.getMinQuantity());
        dto.setMaxQuantity(priceList.getMaxQuantity());
        return dto;
    }

    @Override
    @Transactional
    public void updateSellingPrice(Long id, BigDecimal sellingPrice) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.product.not.found")));
        product.setPrice(sellingPrice);
        productRepository.save(product);
    }
}
