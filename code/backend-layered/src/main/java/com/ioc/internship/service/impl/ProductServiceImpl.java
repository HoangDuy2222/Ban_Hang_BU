package com.ioc.internship.service.impl;

import com.ioc.internship.dto.*;
import com.ioc.internship.entity.*;
import com.ioc.internship.repository.*;
import com.ioc.internship.service.ProductService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;
import java.math.BigDecimal;
@Service
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ReviewRepository reviewRepository;
    private final OrderDetailRepository orderDetailRepository;
    private final UserRepository userRepository;
    private final PromotionRepository promotionRepository;

    public ProductServiceImpl(ProductRepository productRepository,
            CategoryRepository categoryRepository,
            ReviewRepository reviewRepository,
            OrderDetailRepository orderDetailRepository,
            UserRepository userRepository,
            PromotionRepository promotionRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.reviewRepository = reviewRepository;
        this.orderDetailRepository = orderDetailRepository;
        this.userRepository = userRepository;
        this.promotionRepository = promotionRepository;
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

        Pageable limit8 = PageRequest.of(0, 8);

        List<ProductDTO> flashSales = productRepository.findFlashSales(LocalDateTime.now(), limit8)
                .stream().map(this::mapToDTO).collect(Collectors.toList());
        response.setFlashSale(flashSales);

        List<ProductDTO> hotDeals = productRepository.findHotDeals(limit8)
                .stream().map(this::mapToDTO).collect(Collectors.toList());
        response.setHotDeals(hotDeals);

        List<ProductDTO> wholesales = productRepository.findWholesales(limit8)
                .stream().map(this::mapToDTO).collect(Collectors.toList());
        response.setWholesale(wholesales);

        List<ProductDTO> products = productRepository.findFeaturedProducts(limit8)
                .stream().map(this::mapToDTO).collect(Collectors.toList());
        response.setProducts(products);

        response.setTotalProducts((int) productRepository.count());

        return response;
    }

    @Override
    public ProductsPageResponseDTO getProducts(Integer page, Integer pageSize, String keyword, Long categoryId, List<String> brands, List<String> origins, Double minPrice, Double maxPrice, String sortBy) {
        int pageIndex = (page != null && page > 0) ? page - 1 : 0;
        int size = (pageSize != null && pageSize > 0) ? pageSize : 8;

        String validKeyword = (keyword != null && !keyword.trim().isEmpty()) ? keyword.trim() : null;
        String keywordPattern = validKeyword == null
                ? null
                : "%" + validKeyword.toLowerCase(Locale.ROOT) + "%";
        List<String> validBrands = (brands != null && !brands.isEmpty()) ? brands : null;
        List<String> validOrigins = (origins != null && !origins.isEmpty()) ? origins : null;

        Pageable pageable = PageRequest.of(pageIndex, size);
        Page<Product> productPage;
        
        LocalDateTime now = LocalDateTime.now();
        if ("price_asc".equalsIgnoreCase(sortBy)) {
            productPage = productRepository.findProductsWithFiltersSortByPriceAsc(keywordPattern, categoryId, validBrands, validOrigins, minPrice, maxPrice, now, pageable);
        } else if ("price_desc".equalsIgnoreCase(sortBy)) {
            productPage = productRepository.findProductsWithFiltersSortByPriceDesc(keywordPattern, categoryId, validBrands, validOrigins, minPrice, maxPrice, now, pageable);
        } else {
            productPage = productRepository.findProductsWithFilters(keywordPattern, categoryId, validBrands, validOrigins, minPrice, maxPrice, now, pageable);
        }

        ProductsPageResponseDTO response = new ProductsPageResponseDTO();
        response.setItems(productPage.getContent().stream().map(this::mapToDTO).collect(Collectors.toList()));
        response.setTotal(productPage.getTotalElements());
        response.setPage(pageIndex + 1);
        response.setPageSize(size);
        response.setTotalPages(productPage.getTotalPages());

        return response;
    }

    @Override
    public List<CategoryDTO> getCategories() {
        return categoryRepository.findAll().stream().map(this::mapToCategoryDTO)
                .collect(Collectors.toList());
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
        if (slug == null || slug.isEmpty())
            return null;
        try {
            // Extract ID from the last number after the last dash
            int lastDashIndex = slug.lastIndexOf("-");
            if (lastDashIndex == -1)
                return null;

            String idStr = slug.substring(lastDashIndex + 1).trim();
            Long id = Long.parseLong(idStr);
            Product product = productRepository.findById(id).orElse(null);
            if (product != null) {
                return mapToDTO(product);
            }
        } catch (Exception e) {
            // Fallback or log
        }
        return null;
    }

    @Override
    public boolean canReview(Long productId, Long userId) {
        if (productId == null || userId == null)
            return false;
        List<OrderDetail> purchases = orderDetailRepository.findCompletedPurchases(userId, productId);
        if (purchases.isEmpty())
            return false;

        for (OrderDetail od : purchases) {
            if (!reviewRepository.existsByOrderDetail_IdOrderDetail(od.getIdOrderDetail())) {
                return true;
            }
        }
        return false;
    }

    @Override
    @Transactional
    public ReviewDTO addReview(Long userId, CreateReviewRequestDTO request) {
        if (userId == null || request == null) {
            throw new IllegalArgumentException("Dữ liệu không hợp lệ");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng"));

        List<OrderDetail> purchases = orderDetailRepository.findCompletedPurchases(userId, request.getIdProduct());
        if (purchases.isEmpty()) {
            throw new IllegalArgumentException("Bạn cần mua sản phẩm này thành công trước khi gửi đánh giá.");
        }

        OrderDetail unreviewed = null;
        for (OrderDetail od : purchases) {
            if (!reviewRepository.existsByOrderDetail_IdOrderDetail(od.getIdOrderDetail())) {
                unreviewed = od;
                break;
            }
        }

        if (unreviewed == null) {
            throw new IllegalArgumentException("Bạn đã đánh giá tất cả các đơn hàng mua sản phẩm này.");
        }

        Review review = new Review();
        review.setUser(user);
        review.setOrderDetail(unreviewed);
        review.setStar(request.getStar());
        review.setComment(request.getComment());

        Review saved = reviewRepository.save(review);
        return mapToReviewDTO(saved);
    }

    private ProductDTO mapToDTO(Product product) {
        return mapToDTO(product, true);
    }

    private ProductDTO mapToDTO(Product product, boolean deep) {
        ProductDTO dto = new ProductDTO();
        dto.setId(product.getIdProduct());
        dto.setSlug(product.getName().toLowerCase().replaceAll("[^a-z0-9]+", "-") + "-" + product.getIdProduct());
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

        // Deep data fields
        dto.setOrigin(product.getOrigin());
        dto.setUnitName(product.getUnit() != null ? product.getUnit().getName() : "Hộp");
        dto.setDescription(product.getDescription());
        dto.setDetail(product.getDetail());

        // Images
        if (product.getImages() != null && !product.getImages().isEmpty()) {
            dto.setImageUrl(product.getImages().get(0).getUrlImage());
            dto.setImageUrls(product.getImages().stream().map(ProductImage::getUrlImage).collect(Collectors.toList()));
        }

        dto.setStatus(product.getStatus());
        dto.setFeatured(product.getStar() != null && product.getStar() >= 4);
        dto.setFlashSale(
                calculatedPromotionPrice != null && calculatedPromotionPrice.compareTo(product.getPrice()) < 0);
        dto.setHotDeal(product.getStar() != null && product.getStar() == 5);
        dto.setWholesale(product.getPriceLists() != null && !product.getPriceLists().isEmpty());

        Long quantitySoldVal = orderDetailRepository.sumQuantitySoldByProductId(product.getIdProduct());
        long quantitySold = quantitySoldVal != null ? quantitySoldVal : 0L;
        int remainingStock = product.getQuantity() != null ? product.getQuantity() : 0;
        long totalStock = quantitySold + remainingStock;
        int soldPercent = totalStock > 0 ? (int) ((quantitySold * 100) / totalStock) : 0;
        dto.setSoldPercent(soldPercent);

        if (product.getPriceLists() != null) {
            dto.setPriceTiers(
                    product.getPriceLists().stream().map(this::mapToPriceTierDTO).collect(Collectors.toList()));
        }

        if (deep) {
            List<Review> dbReviews = reviewRepository
                    .findByOrderDetail_Product_IdProductOrderByCreatedDateDesc(product.getIdProduct());
            List<ReviewDTO> reviewDTOs = dbReviews.stream().map(this::mapToReviewDTO).collect(Collectors.toList());

            dto.setReviewCount(reviewDTOs.size());
            Double avg = reviewRepository.getAverageStarForProduct(product.getIdProduct());
            dto.setStar(avg != null ? (int) Math.round(avg) : 0);

            Map<Integer, Integer> breakdown = new HashMap<>();
            for (int i = 1; i <= 5; i++)
                breakdown.put(i, 0);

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

            // Related products
            Pageable limit6 = PageRequest.of(0, 6);
            List<Product> related = productRepository
                    .findByCategory_IdCategory(
                            product.getCategory() != null ? product.getCategory().getIdCategory() : 1L, limit6)
                    .getContent().stream()
                    .filter(p -> !p.getIdProduct().equals(product.getIdProduct()))
                    .limit(5)
                    .collect(Collectors.toList());

            dto.setRelatedProducts(related.stream().map(p -> this.mapToDTO(p, false)).collect(Collectors.toList()));
        }

        return dto;
    }

    private ReviewDTO mapToReviewDTO(Review review) {
        ReviewDTO dto = new ReviewDTO();
        dto.setIdReview(review.getIdReview());
        dto.setAuthorName(review.getUser() != null ? review.getUser().getFullName() : "Khách hàng");
        dto.setStar(review.getStar());
        dto.setComment(review.getComment());

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd 'Tháng' MM, yyyy");
        dto.setCreatedDate(review.getCreatedDate() != null ? review.getCreatedDate().format(formatter) : "Gần đây");
        dto.setIsVerified(true);
        return dto;
    }

    private CategoryDTO mapToCategoryDTO(Category category) {
        CategoryDTO dto = new CategoryDTO();
        dto.setId(category.getIdCategory());
        dto.setName(category.getName());
        dto.setSlug(category.getName().toLowerCase().replace(" ", "-"));
        dto.setImage(category.getImage());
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
                BigDecimal multiplier = BigDecimal.valueOf(100).subtract(promoValue);
                sellingPrice = sellingPrice.multiply(multiplier).divide(BigDecimal.valueOf(100), 2, java.math.RoundingMode.HALF_UP);
            }
        }
        
        dto.setSellingPrice(sellingPrice);
        dto.setMinQuantity(priceList.getMinQuantity());
        dto.setMaxQuantity(priceList.getMaxQuantity());
        return dto;
    }
}
