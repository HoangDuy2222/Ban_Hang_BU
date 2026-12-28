package com.ioc.internship.service.impl;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.entity.*;
import com.ioc.internship.repository.*;
import com.ioc.internship.service.AiToolService;
import com.ioc.internship.service.ExternalSearchService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.Normalizer;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.function.Supplier;
import java.util.stream.Collectors;

@Service
public class AiToolServiceImpl implements AiToolService {

    private static final Logger log = LoggerFactory.getLogger(AiToolServiceImpl.class);
    private static final DateTimeFormatter DATE_TIME_FMT =
            DateTimeFormatter.ofPattern(SystemConstants.DISPLAY_DATE_TIME_FORMAT);
    private static final BigDecimal ONE_HUNDRED = BigDecimal.valueOf(100);

    private static final int DEFAULT_PRODUCT_TOOL_LIMIT = 8;
    private static final int MAX_PRODUCT_TOOL_LIMIT = 15;
    private static final int DEFAULT_ORDER_TOOL_LIMIT = 5;
    private static final int MAX_ORDER_TOOL_LIMIT = 20;
    private static final int BRIEF_ORDER_ITEMS_LIMIT = 5;

    private static final int SCORE_EXACT_SKU = 120;
    private static final int SCORE_EXACT_NAME = 100;
    private static final int SCORE_NAME_CONTAINS = 75;
    private static final int SCORE_BRAND_CONTAINS = 40;
    private static final int SCORE_CATEGORY_CONTAINS = 35;
    private static final int SCORE_DESC_CONTAINS = 30;
    private static final int SCORE_DETAIL_CONTAINS = 20;
    private static final int SCORE_TOKEN_IN_NAME = 15;
    private static final int SCORE_TOKEN_IN_COMBINED = 8;

    private static final String SCHEMA_TYPE_OBJECT = "OBJECT";
    private static final String SCHEMA_TYPE_STRING = "STRING";
    private static final String SCHEMA_TYPE_INTEGER = "INTEGER";
    private static final String SCHEMA_TYPE_NUMBER = "NUMBER";
    private static final String SCHEMA_TYPE_BOOLEAN = "BOOLEAN";

    private static final String ERR_UNKNOWN_FUNCTION = "UNKNOWN_FUNCTION";
    private static final String ERR_EXECUTION_ERROR = "EXECUTION_ERROR";
    private static final String ERR_PRODUCT_NOT_FOUND = "PRODUCT_NOT_FOUND";
    private static final String ERR_AUTH_REQUIRED = "AUTH_REQUIRED";
    private static final String ERR_USER_NOT_FOUND = "USER_NOT_FOUND";
    private static final String ERR_MISSING_ORDER_ID = "MISSING_ORDER_ID";
    private static final String ERR_ORDER_NOT_FOUND = "ORDER_NOT_FOUND";

    public static final String FN_GET_CATEGORIES = "get_categories";
    public static final String FN_SEARCH_PRODUCTS = "search_products";
    public static final String FN_GET_PRODUCT_DETAIL = "get_product_detail";
    public static final String FN_GET_ACTIVE_PROMOTIONS = "get_active_promotions";
    public static final String FN_GET_CUSTOMER_ORDERS = "get_customer_orders";
    public static final String FN_GET_CUSTOMER_ORDER_DETAIL = "get_customer_order_detail";
    public static final String FN_GET_CUSTOMER_CART = "get_customer_cart";
    public static final String FN_SEARCH_EXTERNAL_INFO = "search_external_info";

    @Value("${app.order.code-prefix:" + SystemConstants.DEFAULT_ORDER_CODE_PREFIX + "}")
    private String orderCodePrefix;

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final PromotionRepository promotionRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ReviewRepository reviewRepository;
    private final CartRepository cartRepository;
    private final ExternalSearchService externalSearchService;
    private final TransactionTemplate readTxTemplate;

    public AiToolServiceImpl(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            PromotionRepository promotionRepository,
            OrderRepository orderRepository,
            UserRepository userRepository,
            ReviewRepository reviewRepository,
            CartRepository cartRepository,
            ExternalSearchService externalSearchService,
            PlatformTransactionManager transactionManager
    ) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.promotionRepository = promotionRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.reviewRepository = reviewRepository;
        this.cartRepository = cartRepository;
        this.externalSearchService = externalSearchService;
        this.readTxTemplate = new TransactionTemplate(transactionManager);
        this.readTxTemplate.setReadOnly(true);
    }

    @Override
    public List<Map<String, Object>> getFunctionDeclarations() {
        List<Map<String, Object>> declarations = new ArrayList<>();

        declarations.add(functionDeclaration(
                FN_GET_CATEGORIES,
                TextBundle.getText("ai.fn.get_categories.desc"),
                Map.of(
                        "keyword", prop(SCHEMA_TYPE_STRING, TextBundle.getText("ai.fn.get_categories.param.keyword"))
                ),
                List.of()
        ));

        declarations.add(functionDeclaration(
                FN_SEARCH_PRODUCTS,
                TextBundle.getText("ai.fn.search_products.desc"),
                linkedMap(
                        "keyword", prop(SCHEMA_TYPE_STRING, TextBundle.getText("ai.fn.search_products.param.keyword")),
                        "categoryName", prop(SCHEMA_TYPE_STRING, TextBundle.getText("ai.fn.search_products.param.categoryName")),
                        "categoryId", prop(SCHEMA_TYPE_INTEGER, TextBundle.getText("ai.fn.search_products.param.categoryId")),
                        "brand", prop(SCHEMA_TYPE_STRING, TextBundle.getText("ai.fn.search_products.param.brand")),
                        "origin", prop(SCHEMA_TYPE_STRING, TextBundle.getText("ai.fn.search_products.param.origin")),
                        "minPrice", prop(SCHEMA_TYPE_NUMBER, TextBundle.getText("ai.fn.search_products.param.minPrice")),
                        "maxPrice", prop(SCHEMA_TYPE_NUMBER, TextBundle.getText("ai.fn.search_products.param.maxPrice")),
                        "onlyPromotions", prop(SCHEMA_TYPE_BOOLEAN, TextBundle.getText("ai.fn.search_products.param.onlyPromotions")),
                        "sortBy", enumProp(SCHEMA_TYPE_STRING, TextBundle.getText("ai.fn.search_products.param.sortBy"),
                                List.of(
                                        SystemConstants.SORT_PRICE_ASC,
                                        SystemConstants.SORT_PRICE_DESC,
                                        SystemConstants.SORT_RATING_DESC,
                                        SystemConstants.SORT_NEWEST
                                )),
                        "limit", prop(SCHEMA_TYPE_INTEGER, TextBundle.getText("ai.fn.search_products.param.limit"))
                ),
                List.of()
        ));

        declarations.add(functionDeclaration(
                FN_GET_PRODUCT_DETAIL,
                TextBundle.getText("ai.fn.get_product_detail.desc"),
                linkedMap(
                        "productId", prop(SCHEMA_TYPE_INTEGER, TextBundle.getText("ai.fn.get_product_detail.param.productId")),
                        "sku", prop(SCHEMA_TYPE_STRING, TextBundle.getText("ai.fn.get_product_detail.param.sku")),
                        "productName", prop(SCHEMA_TYPE_STRING, TextBundle.getText("ai.fn.get_product_detail.param.productName"))
                ),
                List.of()
        ));

        declarations.add(functionDeclaration(
                FN_GET_ACTIVE_PROMOTIONS,
                TextBundle.getText("ai.fn.get_active_promotions.desc"),
                Map.of(
                        "limit", prop(SCHEMA_TYPE_INTEGER, TextBundle.getText("ai.fn.get_active_promotions.param.limit"))
                ),
                List.of()
        ));

        declarations.add(functionDeclaration(
                FN_GET_CUSTOMER_ORDERS,
                TextBundle.getText("ai.fn.get_customer_orders.desc"),
                linkedMap(
                        "status", enumProp(
                                SCHEMA_TYPE_STRING,
                                TextBundle.getText("ai.fn.get_customer_orders.param.status"),
                                List.of("PENDING", "CONFIRMED", "SHIPPING", "COMPLETED", "CANCELLED")),
                        "limit", prop(SCHEMA_TYPE_INTEGER, TextBundle.getText("ai.fn.get_customer_orders.param.limit"))
                ),
                List.of()
        ));

        declarations.add(functionDeclaration(
                FN_GET_CUSTOMER_ORDER_DETAIL,
                TextBundle.getText("ai.fn.get_customer_order_detail.desc"),
                linkedMap(
                        "orderCode", prop(SCHEMA_TYPE_STRING, TextBundle.getText("ai.fn.get_customer_order_detail.param.orderCode")),
                        "orderId", prop(SCHEMA_TYPE_INTEGER, TextBundle.getText("ai.fn.get_customer_order_detail.param.orderId"))
                ),
                List.of()
        ));

        declarations.add(functionDeclaration(
                FN_GET_CUSTOMER_CART,
                TextBundle.getText("ai.fn.get_customer_cart.desc"),
                Map.of(),
                List.of()
        ));

        declarations.add(functionDeclaration(
                FN_SEARCH_EXTERNAL_INFO,
                TextBundle.getText("ai.fn.search_external_info.desc"),
                linkedMap(
                        "query", prop(SCHEMA_TYPE_STRING, TextBundle.getText("ai.fn.search_external_info.param.query")),
                        "productContext", prop(SCHEMA_TYPE_STRING, TextBundle.getText("ai.fn.search_external_info.param.productContext"))
                ),
                List.of("query")
        ));

        return declarations;
    }

    @Override
    public Map<String, Object> executeTool(String functionName, Map<String, Object> args, String userEmail) {
        Map<String, Object> safeArgs = args != null ? args : Collections.emptyMap();
        log.info(TextBundle.getText("log.ai.tool.call"),
                functionName, safeArgs, userEmail != null ? userEmail : SystemConstants.GUEST_LABEL_CODE);

        try {
            return switch (functionName) {
                case FN_GET_CATEGORIES -> inReadTx(() -> handleGetCategories(safeArgs));
                case FN_SEARCH_PRODUCTS -> inReadTx(() -> handleSearchProducts(safeArgs));
                case FN_GET_PRODUCT_DETAIL -> inReadTx(() -> handleGetProductDetail(safeArgs));
                case FN_GET_ACTIVE_PROMOTIONS -> inReadTx(() -> handleGetActivePromotions(safeArgs));
                case FN_GET_CUSTOMER_ORDERS -> inReadTx(() -> handleGetCustomerOrders(safeArgs, userEmail));
                case FN_GET_CUSTOMER_ORDER_DETAIL -> inReadTx(() -> handleGetCustomerOrderDetail(safeArgs, userEmail));
                case FN_GET_CUSTOMER_CART -> inReadTx(() -> handleGetCustomerCart(userEmail));
                case FN_SEARCH_EXTERNAL_INFO -> handleSearchExternalInfo(safeArgs);
                default -> Map.of(
                        SystemConstants.KEY_SUCCESS, false,
                        SystemConstants.KEY_ERROR, ERR_UNKNOWN_FUNCTION,
                        SystemConstants.KEY_MESSAGE, TextBundle.format("ai.tool.err.unknown.fn", functionName)
                );
            };
        } catch (Exception e) {
            log.error(TextBundle.getText("log.ai.tool.error"), functionName, e.getMessage(), e);
            return Map.of(
                    SystemConstants.KEY_SUCCESS, false,
                    SystemConstants.KEY_ERROR, ERR_EXECUTION_ERROR,
                    SystemConstants.KEY_MESSAGE, TextBundle.format("ai.tool.err.execution", e.getMessage())
            );
        }
    }

    private Map<String, Object> inReadTx(Supplier<Map<String, Object>> action) {
        Map<String, Object> res = readTxTemplate.execute(status -> action.get());
        return res != null ? res : Collections.emptyMap();
    }

    private Map<String, Object> handleSearchExternalInfo(Map<String, Object> args) {
        String query = getString(args, "query");
        String productContext = getString(args, "productContext");
        return externalSearchService.searchExternalInfo(query, productContext);
    }

    private Map<String, Object> handleGetCategories(Map<String, Object> args) {
        String keyword = getString(args, "keyword");
        String normKeyword = normalize(keyword);

        List<Object[]> counts = productRepository.countProductsByCategory();
        Map<Long, Long> directCountMap = new HashMap<>();
        for (Object[] row : counts) {
            if (row[0] != null && row[1] != null) {
                directCountMap.put((Long) row[0], (Long) row[1]);
            }
        }

        List<Category> allCategories = categoryRepository.findAll().stream()
                .filter(c -> c.getStatus() == null || c.getStatus() == SystemConstants.STATUS_ACTIVE)
                .toList();

        Map<Long, String> categoryNameById = allCategories.stream()
                .collect(Collectors.toMap(Category::getIdCategory, Category::getName, (a, b) -> a));

        List<Map<String, Object>> categoryList = new ArrayList<>();
        for (Category cat : allCategories) {
            if (!normKeyword.isEmpty()
                    && !normalize(cat.getName()).contains(normKeyword)
                    && !normalize(cat.getDescription()).contains(normKeyword)) {
                continue;
            }

            long totalCount = directCountMap.getOrDefault(cat.getIdCategory(), 0L);
            if (cat.getParentId() == null) {
                long childSum = allCategories.stream()
                        .filter(child -> cat.getIdCategory().equals(child.getParentId()))
                        .mapToLong(child -> directCountMap.getOrDefault(child.getIdCategory(), 0L))
                        .sum();
                totalCount += childSum;
            }

            Map<String, Object> item = new LinkedHashMap<>();
            item.put("categoryId", cat.getIdCategory());
            item.put(SystemConstants.KEY_NAME, cat.getName());
            if (cat.getParentId() != null) {
                item.put("parentCategoryId", cat.getParentId());
                item.put("parentCategoryName", categoryNameById.getOrDefault(cat.getParentId(), ""));
            }
            if (cat.getDescription() != null && !cat.getDescription().isBlank()) {
                item.put("description", cat.getDescription());
            }
            item.put("productCount", totalCount);
            categoryList.add(item);
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put(SystemConstants.KEY_SUCCESS, true);
        response.put("totalCategories", categoryList.size());
        response.put("categories", categoryList);
        return response;
    }

    private Map<String, Object> handleSearchProducts(Map<String, Object> args) {
        String keyword = getString(args, "keyword");
        String categoryName = getString(args, "categoryName");
        Long categoryId = getLong(args, "categoryId");
        String brand = getString(args, "brand");
        String origin = getString(args, "origin");
        Double minPrice = getDouble(args, "minPrice");
        Double maxPrice = getDouble(args, "maxPrice");
        boolean onlyPromotions = Boolean.TRUE.equals(getBoolean(args, "onlyPromotions"));
        String sortBy = getString(args, "sortBy");
        int limit = clamp(getInteger(args, "limit", DEFAULT_PRODUCT_TOOL_LIMIT), 1, MAX_PRODUCT_TOOL_LIMIT);

        String normKeyword = normalize(keyword);
        String normBrand = normalize(brand);
        String normOrigin = normalize(origin);
        String normCategoryName = normalize(categoryName);

        Set<Long> matchedCategoryIds = resolveMatchingCategoryIds(categoryId, normCategoryName);
        if ((categoryId != null || !normCategoryName.isEmpty()) && matchedCategoryIds.isEmpty()) {
            return Map.of(
                    SystemConstants.KEY_SUCCESS, true,
                    "totalMatched", 0,
                    "products", List.of(),
                    "note", TextBundle.getText("ai.tool.note.category.not.found")
            );
        }

        List<Product> activeProducts = productRepository.findAll().stream()
                .filter(p -> p.getStatus() == null || p.getStatus() == SystemConstants.STATUS_ACTIVE)
                .toList();

        List<ScoredProduct> matched = new ArrayList<>();
        for (Product p : activeProducts) {
            if (!matchedCategoryIds.isEmpty()) {
                Long pCatId = p.getCategory() != null ? p.getCategory().getIdCategory() : null;
                if (pCatId == null || !matchedCategoryIds.contains(pCatId)) {
                    continue;
                }
            }

            if (!normBrand.isEmpty() && !normalize(p.getBrand()).contains(normBrand)) {
                continue;
            }

            if (!normOrigin.isEmpty() && !normalize(p.getOrigin()).contains(normOrigin)) {
                continue;
            }

            BigDecimal effectivePrice = getEffectivePrice(p);
            if (minPrice != null && effectivePrice.doubleValue() < minPrice) {
                continue;
            }
            if (maxPrice != null && effectivePrice.doubleValue() > maxPrice) {
                continue;
            }

            if (onlyPromotions) {
                BigDecimal promoVal = p.getActivePromotionValue();
                if (promoVal == null || promoVal.compareTo(BigDecimal.ZERO) <= 0) {
                    continue;
                }
            }

            int score = 1;
            if (!normKeyword.isEmpty()) {
                score = computeKeywordRelevance(p, normKeyword);
                if (score <= 0) {
                    continue;
                }
            }

            matched.add(new ScoredProduct(p, score, effectivePrice));
        }

        sortProducts(matched, sortBy, !normKeyword.isEmpty());

        List<Map<String, Object>> items = matched.stream()
                .limit(limit)
                .map(sp -> toProductSummaryMap(sp.product()))
                .toList();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put(SystemConstants.KEY_SUCCESS, true);
        result.put("totalMatched", matched.size());
        result.put("returnedCount", items.size());
        result.put("products", items);
        return result;
    }

    private Set<Long> resolveMatchingCategoryIds(Long categoryId, String normCategoryName) {
        if (categoryId == null && normCategoryName.isEmpty()) {
            return Collections.emptySet();
        }

        List<Category> allCategories = categoryRepository.findAll();
        Set<Long> seedIds = new HashSet<>();

        for (Category c : allCategories) {
            if (categoryId != null && categoryId.equals(c.getIdCategory())) {
                seedIds.add(c.getIdCategory());
            }
            if (!normCategoryName.isEmpty()) {
                String normCat = normalize(c.getName());
                if (normCat.contains(normCategoryName) || normCategoryName.contains(normCat)) {
                    seedIds.add(c.getIdCategory());
                }
            }
        }

        if (seedIds.isEmpty()) {
            return Collections.emptySet();
        }

        Set<Long> expanded = new HashSet<>(seedIds);
        for (Category c : allCategories) {
            if (c.getParentId() != null && seedIds.contains(c.getParentId())) {
                expanded.add(c.getIdCategory());
            }
        }
        return expanded;
    }

    private int computeKeywordRelevance(Product p, String normKeyword) {
        String normName = normalize(p.getName());
        String normSku = normalize(p.getSku());
        String normBrand = normalize(p.getBrand());
        String normCat = p.getCategory() != null ? normalize(p.getCategory().getName()) : "";
        String normDesc = normalize(p.getDescription());
        String normDetail = normalize(p.getDetail());

        int score = 0;
        if (!normSku.isEmpty() && normSku.equals(normKeyword)) {
            score += SCORE_EXACT_SKU;
        } else if (normName.equals(normKeyword)) {
            score += SCORE_EXACT_NAME;
        } else if (normName.contains(normKeyword)) {
            score += SCORE_NAME_CONTAINS;
        }

        if (normBrand.contains(normKeyword)) {
            score += SCORE_BRAND_CONTAINS;
        }
        if (normCat.contains(normKeyword)) {
            score += SCORE_CATEGORY_CONTAINS;
        }
        if (normDesc.contains(normKeyword)) {
            score += SCORE_DESC_CONTAINS;
        }
        if (normDetail.contains(normKeyword)) {
            score += SCORE_DETAIL_CONTAINS;
        }

        if (score > 0) {
            return score;
        }

        Set<String> stopWords = getStopWords();
        String[] tokens = Arrays.stream(normKeyword.split("\\s+"))
                .filter(t -> t.length() >= 2 && !stopWords.contains(t))
                .toArray(String[]::new);

        if (tokens.length == 0) {
            return 0;
        }

        int matchedTokens = 0;
        int tokenScore = 0;
        String combined = normName + " " + normCat + " " + normDesc + " " + normDetail + " " + normBrand;
        for (String token : tokens) {
            if (normName.contains(token)) {
                matchedTokens++;
                tokenScore += SCORE_TOKEN_IN_NAME;
            } else if (combined.contains(token)) {
                matchedTokens++;
                tokenScore += SCORE_TOKEN_IN_COMBINED;
            }
        }

        int minRequired = Math.max(1, (tokens.length + 1) / 2);
        return matchedTokens >= minRequired ? tokenScore : 0;
    }

    private Set<String> getStopWords() {
        String raw = TextBundle.getText("ai.tool.stopwords");
        if (raw == null || raw.isBlank()) {
            return Collections.emptySet();
        }
        return Arrays.stream(raw.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toSet());
    }

    private void sortProducts(List<ScoredProduct> list, String sortBy, boolean hasKeyword) {
        if (SystemConstants.SORT_PRICE_ASC.equalsIgnoreCase(sortBy)) {
            list.sort(Comparator.comparing(ScoredProduct::effectivePrice));
        } else if (SystemConstants.SORT_PRICE_DESC.equalsIgnoreCase(sortBy)) {
            list.sort(Comparator.comparing(ScoredProduct::effectivePrice).reversed());
        } else if (SystemConstants.SORT_RATING_DESC.equalsIgnoreCase(sortBy)) {
            list.sort(Comparator.comparing((ScoredProduct sp) -> sp.product().getStar() != null ? sp.product().getStar() : 0).reversed());
        } else if (SystemConstants.SORT_NEWEST.equalsIgnoreCase(sortBy)) {
            list.sort(Comparator.comparing((ScoredProduct sp) -> sp.product().getIdProduct()).reversed());
        } else if (hasKeyword) {
            list.sort(Comparator.comparingInt(ScoredProduct::score).reversed()
                    .thenComparing((ScoredProduct sp) -> sp.product().getIdProduct(), Comparator.reverseOrder()));
        } else {
            list.sort(Comparator.comparing((ScoredProduct sp) -> sp.product().getIdProduct()).reversed());
        }
    }

    private record ScoredProduct(Product product, int score, BigDecimal effectivePrice) {}

    private Map<String, Object> handleGetProductDetail(Map<String, Object> args) {
        Long productId = getLong(args, "productId");
        String sku = getString(args, "sku");
        String productName = getString(args, "productName");

        Product target = null;
        if (productId != null) {
            target = productRepository.findById(productId)
                    .filter(p -> p.getStatus() == null || p.getStatus() == SystemConstants.STATUS_ACTIVE)
                    .orElse(null);
        }

        if (target == null && sku != null && !sku.isBlank()) {
            String normSku = normalize(sku);
            target = productRepository.findAll().stream()
                    .filter(p -> p.getStatus() == null || p.getStatus() == SystemConstants.STATUS_ACTIVE)
                    .filter(p -> normalize(p.getSku()).equals(normSku))
                    .findFirst()
                    .orElse(null);
        }

        if (target == null && productName != null && !productName.isBlank()) {
            String normName = normalize(productName);
            target = productRepository.findAll().stream()
                    .filter(p -> p.getStatus() == null || p.getStatus() == SystemConstants.STATUS_ACTIVE)
                    .max(Comparator.comparingInt(p -> computeKeywordRelevance(p, normName)))
                    .filter(p -> computeKeywordRelevance(p, normName) > 0)
                    .orElse(null);
        }

        if (target == null) {
            return Map.of(
                    SystemConstants.KEY_SUCCESS, false,
                    SystemConstants.KEY_ERROR, ERR_PRODUCT_NOT_FOUND,
                    SystemConstants.KEY_MESSAGE, TextBundle.getText("ai.tool.err.product.not.found")
            );
        }

        Map<String, Object> detail = toProductSummaryMap(target);
        if (target.getUnit() != null) {
            detail.put("unit", target.getUnit().getName());
        }
        if (target.getDetail() != null && !target.getDetail().isBlank()) {
            detail.put("detail", target.getDetail());
        }

        Double avgStar = reviewRepository.getAverageStarForProduct(target.getIdProduct());
        long reviewCount = reviewRepository.countByOrderDetail_Product_IdProduct(target.getIdProduct());
        detail.put("averageRating", avgStar != null
                ? Math.round(avgStar * 10.0) / 10.0
                : (target.getStar() != null ? target.getStar() : 0));
        detail.put("reviewCount", reviewCount);

        if (target.getPriceLists() != null && !target.getPriceLists().isEmpty()) {
            BigDecimal promoVal = target.getActivePromotionValue();
            List<Map<String, Object>> wholesaleTiers = new ArrayList<>();
            for (PriceList pl : target.getPriceLists()) {
                BigDecimal tierPrice = pl.getSellingPrice();
                if (tierPrice != null && promoVal != null && promoVal.compareTo(BigDecimal.ZERO) > 0) {
                    tierPrice = tierPrice.multiply(ONE_HUNDRED.subtract(promoVal))
                            .divide(ONE_HUNDRED, 2, RoundingMode.HALF_UP);
                }
                Map<String, Object> tier = new LinkedHashMap<>();
                tier.put("priceType", pl.getPriceType());
                tier.put("minQuantity", pl.getMinQuantity());
                tier.put("maxQuantity", pl.getMaxQuantity());
                tier.put(SystemConstants.KEY_SELLING_PRICE, tierPrice);
                wholesaleTiers.add(tier);
            }
            detail.put("wholesaleTiers", wholesaleTiers);
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put(SystemConstants.KEY_SUCCESS, true);
        response.put("product", detail);
        return response;
    }

    private Map<String, Object> handleGetActivePromotions(Map<String, Object> args) {
        int limit = clamp(getInteger(args, "limit", DEFAULT_PRODUCT_TOOL_LIMIT), 1, MAX_PRODUCT_TOOL_LIMIT);
        LocalDateTime now = LocalDateTime.now();

        List<Promotion> activePromotions = promotionRepository.findActivePromotions(now);
        List<Map<String, Object>> promoList = activePromotions.stream().map(promo -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("promotionId", promo.getIdPromotion());
            m.put(SystemConstants.KEY_NAME, promo.getName());
            m.put("discountPercent", promo.getPromotionValue());
            if (promo.getDescription() != null && !promo.getDescription().isBlank()) {
                m.put("description", promo.getDescription());
            }
            if (promo.getStartDate() != null) {
                m.put("startDate", promo.getStartDate().format(DATE_TIME_FMT));
            }
            if (promo.getEndDate() != null) {
                m.put("endDate", promo.getEndDate().format(DATE_TIME_FMT));
            }
            return m;
        }).toList();

        List<Map<String, Object>> discountedProducts = productRepository
                .findFlashSales(now, PageRequest.of(0, limit))
                .stream()
                .map(this::toProductSummaryMap)
                .toList();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put(SystemConstants.KEY_SUCCESS, true);
        response.put("activePromotionsCount", promoList.size());
        response.put("promotions", promoList);
        response.put("discountedProducts", discountedProducts);
        return response;
    }

    private Map<String, Object> handleGetCustomerOrders(Map<String, Object> args, String userEmail) {
        if (userEmail == null || userEmail.isBlank()) {
            return Map.of(
                    SystemConstants.KEY_SUCCESS, false,
                    "authenticated", false,
                    SystemConstants.KEY_ERROR, ERR_AUTH_REQUIRED,
                    SystemConstants.KEY_MESSAGE, TextBundle.getText("ai.tool.err.auth.orders")
            );
        }

        User user = userRepository.findByEmail(userEmail).orElse(null);
        if (user == null) {
            return Map.of(
                    SystemConstants.KEY_SUCCESS, false,
                    "authenticated", false,
                    SystemConstants.KEY_ERROR, ERR_USER_NOT_FOUND,
                    SystemConstants.KEY_MESSAGE, TextBundle.getText("ai.tool.err.user.not.found")
            );
        }

        String statusFilterStr = getString(args, "status");
        Integer statusCode = parseOrderStatusCode(statusFilterStr);
        int limit = clamp(getInteger(args, "limit", DEFAULT_ORDER_TOOL_LIMIT), 1, MAX_ORDER_TOOL_LIMIT);

        List<Order> userOrders = orderRepository.findByUser_Id(user.getId()).stream()
                .filter(o -> statusCode == null || statusCode.equals(o.getStatus()))
                .sorted(Comparator.comparing(Order::getIdOrder).reversed())
                .toList();

        List<Map<String, Object>> orderSummaries = userOrders.stream()
                .limit(limit)
                .map(o -> toOrderMap(o, false))
                .toList();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put(SystemConstants.KEY_SUCCESS, true);
        response.put("authenticated", true);
        response.put("customerName", user.getFullName());
        response.put("totalOrdersMatched", userOrders.size());
        response.put("returnedCount", orderSummaries.size());
        response.put("orders", orderSummaries);
        return response;
    }

    private Map<String, Object> handleGetCustomerOrderDetail(Map<String, Object> args, String userEmail) {
        if (userEmail == null || userEmail.isBlank()) {
            return Map.of(
                    SystemConstants.KEY_SUCCESS, false,
                    "authenticated", false,
                    SystemConstants.KEY_ERROR, ERR_AUTH_REQUIRED,
                    SystemConstants.KEY_MESSAGE, TextBundle.getText("ai.tool.err.auth.order.detail")
            );
        }

        User user = userRepository.findByEmail(userEmail).orElse(null);
        if (user == null) {
            return Map.of(
                    SystemConstants.KEY_SUCCESS, false,
                    SystemConstants.KEY_ERROR, ERR_USER_NOT_FOUND,
                    SystemConstants.KEY_MESSAGE, TextBundle.getText("ai.tool.err.user.not.found")
            );
        }

        Long orderId = getLong(args, "orderId");
        String orderCode = getString(args, "orderCode");

        if (orderId == null && orderCode != null && !orderCode.isBlank()) {
            String digits = orderCode.replaceAll("[^0-9]", "");
            if (!digits.isEmpty()) {
                try {
                    orderId = Long.parseLong(digits);
                } catch (NumberFormatException ignored) {
                }
            }
        }

        if (orderId == null) {
            return Map.of(
                    SystemConstants.KEY_SUCCESS, false,
                    SystemConstants.KEY_ERROR, ERR_MISSING_ORDER_ID,
                    SystemConstants.KEY_MESSAGE, TextBundle.format("ai.tool.err.missing.order.id", orderCodePrefix)
            );
        }

        Order order = orderRepository.findById(orderId).orElse(null);
        if (order == null || order.getUser() == null || !order.getUser().getId().equals(user.getId())) {
            return Map.of(
                    SystemConstants.KEY_SUCCESS, false,
                    SystemConstants.KEY_ERROR, ERR_ORDER_NOT_FOUND,
                    SystemConstants.KEY_MESSAGE, TextBundle.getText("ai.tool.err.order.not.found")
            );
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put(SystemConstants.KEY_SUCCESS, true);
        response.put("order", toOrderMap(order, true));
        return response;
    }

    private Map<String, Object> handleGetCustomerCart(String userEmail) {
        if (userEmail == null || userEmail.isBlank()) {
            return Map.of(
                    SystemConstants.KEY_SUCCESS, false,
                    "authenticated", false,
                    SystemConstants.KEY_ERROR, ERR_AUTH_REQUIRED,
                    SystemConstants.KEY_MESSAGE, TextBundle.getText("ai.tool.err.auth.cart")
            );
        }

        User user = userRepository.findByEmail(userEmail).orElse(null);
        if (user == null) {
            return Map.of(
                    SystemConstants.KEY_SUCCESS, false,
                    SystemConstants.KEY_ERROR, ERR_USER_NOT_FOUND,
                    SystemConstants.KEY_MESSAGE, TextBundle.getText("ai.tool.err.user.not.found")
            );
        }

        Optional<Cart> cartOpt = cartRepository.findByUser(user);
        List<Map<String, Object>> items = new ArrayList<>();
        BigDecimal subTotal = BigDecimal.ZERO;
        BigDecimal discountAmount = BigDecimal.ZERO;

        if (cartOpt.isPresent() && cartOpt.get().getCartItems() != null) {
            for (CartItem ci : cartOpt.get().getCartItems()) {
                Product product = ci.getProduct();
                if (product == null) {
                    continue;
                }

                BigDecimal originalPrice = product.getPrice();
                BigDecimal actualPrice = originalPrice;
                boolean isWholesale = false;

                if (product.getPriceLists() != null && !product.getPriceLists().isEmpty()) {
                    for (PriceList pl : product.getPriceLists()) {
                        int min = pl.getMinQuantity() != null ? pl.getMinQuantity() : 0;
                        int max = pl.getMaxQuantity() != null ? pl.getMaxQuantity() : Integer.MAX_VALUE;
                        if (ci.getQuantity() >= min && ci.getQuantity() <= max) {
                            actualPrice = pl.getSellingPrice();
                            isWholesale = true;
                            break;
                        }
                    }
                }

                BigDecimal promoValue = product.getActivePromotionValue();
                if (promoValue != null && promoValue.compareTo(BigDecimal.ZERO) > 0) {
                    actualPrice = actualPrice.multiply(ONE_HUNDRED.subtract(promoValue))
                            .divide(ONE_HUNDRED, 2, RoundingMode.HALF_UP);
                }

                BigDecimal lineTotal = actualPrice.multiply(BigDecimal.valueOf(ci.getQuantity()));
                subTotal = subTotal.add(originalPrice.multiply(BigDecimal.valueOf(ci.getQuantity())));
                discountAmount = discountAmount.add(
                        originalPrice.subtract(actualPrice).multiply(BigDecimal.valueOf(ci.getQuantity()))
                );

                Map<String, Object> itemMap = new LinkedHashMap<>();
                itemMap.put("productId", product.getIdProduct());
                itemMap.put("productName", product.getName());
                itemMap.put("sku", product.getSku());
                itemMap.put("quantity", ci.getQuantity());
                itemMap.put("originalPrice", originalPrice);
                itemMap.put("finalUnitPrice", actualPrice);
                itemMap.put("isWholesaleApplied", isWholesale);
                itemMap.put("lineTotal", lineTotal);
                items.add(itemMap);
            }
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put(SystemConstants.KEY_SUCCESS, true);
        response.put("itemCount", items.size());
        response.put("subTotal", subTotal);
        response.put("discountAmount", discountAmount);
        response.put("totalAmount", subTotal.subtract(discountAmount));
        response.put(SystemConstants.KEY_ITEMS, items);
        return response;
    }

    private Map<String, Object> toProductSummaryMap(Product p) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("productId", p.getIdProduct());
        m.put(SystemConstants.KEY_NAME, p.getName());
        m.put("sku", p.getSku());
        if (p.getCategory() != null) {
            m.put("categoryName", p.getCategory().getName());
        }
        if (p.getBrand() != null && !p.getBrand().isBlank()) {
            m.put("brand", p.getBrand());
        }
        if (p.getOrigin() != null && !p.getOrigin().isBlank()) {
            m.put("origin", p.getOrigin());
        }

        BigDecimal originalPrice = p.getPrice();
        BigDecimal promoValue = p.getActivePromotionValue();
        BigDecimal finalPrice = getEffectivePrice(p);

        m.put("originalPrice", originalPrice);
        m.put("finalPrice", finalPrice);
        if (promoValue != null && promoValue.compareTo(BigDecimal.ZERO) > 0) {
            m.put("discountPercent", promoValue);
            if (p.getPromotion() != null && p.getPromotion().getName() != null) {
                m.put("promotionName", p.getPromotion().getName());
            }
        }
        m.put("inStock", p.getQuantity() != null && p.getQuantity() > 0);
        if (p.getStar() != null && p.getStar() > 0) {
            m.put("star", p.getStar());
        }
        if (p.getDescription() != null && !p.getDescription().isBlank()) {
            m.put("description", p.getDescription());
        }
        return m;
    }

    private BigDecimal getEffectivePrice(Product p) {
        BigDecimal promoPrice = p.getCalculatedPromotionPrice();
        return promoPrice != null ? promoPrice : p.getPrice();
    }

    private Map<String, Object> toOrderMap(Order order, boolean includeFullDetail) {
        Map<String, Object> m = new LinkedHashMap<>();
        String orderCode = orderCodePrefix + String.format(SystemConstants.CODE_FIVE_DIGIT_FORMAT, order.getIdOrder());
        m.put("orderId", order.getIdOrder());
        m.put("orderCode", orderCode);
        m.put("statusCode", order.getStatus());
        m.put("statusText", formatOrderStatus(order.getStatus()));
        m.put("paymentMethod", order.getOrderType() != null ? order.getOrderType() : SystemConstants.ORDER_TYPE_COD);
        m.put("subtotal", order.getSubtotal());
        m.put("discountPrice", order.getDiscountPrice());
        m.put("totalPrice", order.getTotalPrice());
        if (order.getCreateDate() != null) {
            m.put("createdAt", order.getCreateDate().format(DATE_TIME_FMT));
        }
        if (order.getStatusDate() != null) {
            m.put("statusUpdatedAt", order.getStatusDate().format(DATE_TIME_FMT));
        }
        if (order.getNote() != null && !order.getNote().isBlank()) {
            m.put("note", order.getNote());
        }

        List<OrderDetail> details = order.getOrderDetails() != null ? order.getOrderDetails() : List.of();
        if (includeFullDetail) {
            if (order.getAddress() != null) {
                m.put("receiverName", order.getAddress().getFullName());
                m.put("receiverPhone", order.getAddress().getPhone());
                m.put("shippingAddress", order.getAddress().getAddress());
            }
            List<Map<String, Object>> itemList = new ArrayList<>();
            for (OrderDetail d : details) {
                Map<String, Object> dm = new LinkedHashMap<>();
                dm.put("productId", d.getProduct() != null ? d.getProduct().getIdProduct() : null);
                dm.put("productName", d.getProductName());
                dm.put("sku", d.getProduct() != null ? d.getProduct().getSku() : null);
                dm.put("quantity", d.getQuantity());
                dm.put("unitPrice", d.getUnitPrice());
                dm.put("lineTotal", d.getLineTotal());
                itemList.add(dm);
            }
            m.put(SystemConstants.KEY_ITEMS, itemList);
        } else {
            m.put("itemCount", details.size());
            List<String> briefItems = details.stream()
                    .limit(BRIEF_ORDER_ITEMS_LIMIT)
                    .map(d -> d.getProductName() + " (x" + d.getQuantity() + ")")
                    .toList();
            m.put("itemsSummary", briefItems);
        }

        return m;
    }

    private Integer parseOrderStatusCode(String status) {
        if (status == null || status.isBlank()) {
            return null;
        }
        return switch (status.trim().toUpperCase(Locale.ROOT)) {
            case "PENDING", "1" -> SystemConstants.ORDER_STATUS_PENDING;
            case "CONFIRMED", "PROCESSING", "2" -> SystemConstants.ORDER_STATUS_PROCESSING;
            case "SHIPPING", "3" -> SystemConstants.ORDER_STATUS_SHIPPING;
            case "COMPLETED", "DELIVERED", "4" -> SystemConstants.ORDER_STATUS_COMPLETED;
            case "CANCELLED", "CANCELED", "5" -> SystemConstants.ORDER_STATUS_CANCELLED;
            default -> null;
        };
    }

    private String formatOrderStatus(Integer status) {
        if (status == null) {
            return TextBundle.getText("label.status.unknown");
        }
        return switch (status) {
            case SystemConstants.ORDER_STATUS_PENDING -> TextBundle.getText("label.status.pending");
            case SystemConstants.ORDER_STATUS_PROCESSING -> TextBundle.getText("ai.tool.order.status.2");
            case SystemConstants.ORDER_STATUS_SHIPPING -> TextBundle.getText("label.status.shipping");
            case SystemConstants.ORDER_STATUS_COMPLETED -> TextBundle.getText("ai.tool.order.status.4");
            case SystemConstants.ORDER_STATUS_CANCELLED -> TextBundle.getText("label.status.cancelled");
            default -> TextBundle.format("ai.tool.order.status.other", status);
        };
    }

    private static String normalize(String input) {
        if (input == null || input.isBlank()) {
            return "";
        }
        String nfd = Normalizer.normalize(input.trim().toLowerCase(Locale.ROOT), Normalizer.Form.NFD);
        return nfd.replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
                .replace('đ', 'd')
                .replaceAll("\\s+", " ")
                .trim();
    }

    private static Map<String, Object> functionDeclaration(
            String name,
            String description,
            Map<String, Object> properties,
            List<String> required
    ) {
        Map<String, Object> schema = new LinkedHashMap<>();
        schema.put("type", SCHEMA_TYPE_OBJECT);
        schema.put("properties", properties);
        if (required != null && !required.isEmpty()) {
            schema.put("required", required);
        }

        Map<String, Object> fn = new LinkedHashMap<>();
        fn.put(SystemConstants.KEY_NAME, name);
        fn.put("description", description);
        fn.put("parameters", schema);
        return fn;
    }

    private static Map<String, Object> prop(String type, String description) {
        Map<String, Object> p = new LinkedHashMap<>();
        p.put("type", type);
        p.put("description", description);
        return p;
    }

    private static Map<String, Object> enumProp(String type, String description, List<String> enumValues) {
        Map<String, Object> p = new LinkedHashMap<>();
        p.put("type", type);
        p.put("description", description);
        p.put("enum", enumValues);
        return p;
    }

    private static Map<String, Object> linkedMap(Object... keyValues) {
        Map<String, Object> map = new LinkedHashMap<>();
        for (int i = 0; i < keyValues.length; i += 2) {
            map.put((String) keyValues[i], keyValues[i + 1]);
        }
        return map;
    }

    private static String getString(Map<String, Object> args, String key) {
        Object val = args.get(key);
        return val != null ? String.valueOf(val).trim() : null;
    }

    private static Long getLong(Map<String, Object> args, String key) {
        Object val = args.get(key);
        if (val == null) {
            return null;
        }
        if (val instanceof Number num) {
            return num.longValue();
        }
        try {
            return Long.parseLong(String.valueOf(val).trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static int getInteger(Map<String, Object> args, String key, int defaultValue) {
        Object val = args.get(key);
        if (val == null) {
            return defaultValue;
        }
        if (val instanceof Number num) {
            return num.intValue();
        }
        try {
            return Integer.parseInt(String.valueOf(val).trim());
        } catch (NumberFormatException e) {
            return defaultValue;
        }
    }

    private static Double getDouble(Map<String, Object> args, String key) {
        Object val = args.get(key);
        if (val == null) {
            return null;
        }
        if (val instanceof Number num) {
            return num.doubleValue();
        }
        try {
            return Double.parseDouble(String.valueOf(val).trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static Boolean getBoolean(Map<String, Object> args, String key) {
        Object val = args.get(key);
        if (val == null) {
            return null;
        }
        if (val instanceof Boolean b) {
            return b;
        }
        return Boolean.parseBoolean(String.valueOf(val).trim());
    }

    private static int clamp(int val, int min, int max) {
        return Math.max(min, Math.min(max, val));
    }
}
