package com.ioc.internship.service.impl;

import com.ioc.internship.common.constants.ErrorCodes;
import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.exception.CustomBusinessException;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.common.utils.SlugUtils;
import com.ioc.internship.dto.NewsArticleDTO;
import com.ioc.internship.dto.NewsCategoryDTO;
import com.ioc.internship.dto.NewsHomeResponseDTO;
import com.ioc.internship.dto.NewsStatsDTO;
import com.ioc.internship.dto.ProductDTO;
import com.ioc.internship.dto.request.NewsArticleRequestDTO;
import com.ioc.internship.dto.request.NewsCategoryRequestDTO;
import com.ioc.internship.dto.response.PaginatedRes;
import com.ioc.internship.entity.NewsArticle;
import com.ioc.internship.entity.NewsCategory;
import com.ioc.internship.entity.NewsletterSubscriber;
import com.ioc.internship.entity.Product;
import com.ioc.internship.entity.ProductImage;
import com.ioc.internship.entity.Promotion;
import com.ioc.internship.repository.NewsArticleRepository;
import com.ioc.internship.repository.NewsCategoryRepository;
import com.ioc.internship.repository.NewsletterSubscriberRepository;
import com.ioc.internship.repository.ProductRepository;
import com.ioc.internship.service.NewsService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class NewsServiceImpl implements NewsService {

    private static final double PERCENT_SCALE = 100.0;
    private static final double ROUNDING_TENTHS = 10.0;
    private static final int FEATURED_FETCH_LIMIT = 3;

    private final NewsArticleRepository newsArticleRepository;
    private final NewsCategoryRepository newsCategoryRepository;
    private final NewsletterSubscriberRepository newsletterSubscriberRepository;
    private final ProductRepository productRepository;

    public NewsServiceImpl(
            NewsArticleRepository newsArticleRepository,
            NewsCategoryRepository newsCategoryRepository,
            NewsletterSubscriberRepository newsletterSubscriberRepository,
            ProductRepository productRepository) {
        this.newsArticleRepository = newsArticleRepository;
        this.newsCategoryRepository = newsCategoryRepository;
        this.newsletterSubscriberRepository = newsletterSubscriberRepository;
        this.productRepository = productRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public NewsHomeResponseDTO getNewsHome(int page, int size, Long categoryId, String keyword) {
        NewsHomeResponseDTO response = new NewsHomeResponseDTO();
        response.setCategories(getCategories());

        // Featured Main + up to 2 Sub-Featured
        List<NewsArticle> featuredList = newsArticleRepository
                .findByStatusAndIsFeaturedTrueOrderByPublishedDateDescIdArticleDesc(
                        SystemConstants.NEWS_STATUS_PUBLISHED,
                        PageRequest.of(0, FEATURED_FETCH_LIMIT));

        if (featuredList.size() < FEATURED_FETCH_LIMIT) {
            List<Long> existingIds = featuredList.stream()
                    .map(NewsArticle::getIdArticle)
                    .collect(Collectors.toList());
            Page<NewsArticle> recentPublished = newsArticleRepository.findPublishedArticles(
                    SystemConstants.NEWS_STATUS_PUBLISHED,
                    null,
                    "",
                    PageRequest.of(0, FEATURED_FETCH_LIMIT + SystemConstants.NEWS_SUB_FEATURED_LIMIT));
            for (NewsArticle candidate : recentPublished.getContent()) {
                if (featuredList.size() >= FEATURED_FETCH_LIMIT) {
                    break;
                }
                if (!existingIds.contains(candidate.getIdArticle())) {
                    featuredList.add(candidate);
                }
            }
        }

        if (!featuredList.isEmpty()) {
            response.setFeaturedMain(mapToSummaryDTO(featuredList.get(0)));
            if (featuredList.size() > 1) {
                int endIdx = Math.min(featuredList.size(), 1 + SystemConstants.NEWS_SUB_FEATURED_LIMIT);
                List<NewsArticleDTO> subFeatured = featuredList.subList(1, endIdx).stream()
                        .map(this::mapToSummaryDTO)
                        .collect(Collectors.toList());
                response.setFeaturedSub(subFeatured);
            } else {
                response.setFeaturedSub(Collections.emptyList());
            }
        } else {
            response.setFeaturedSub(Collections.emptyList());
        }

        // Top 10 latest articles (fixed max 10 newest published articles)
        List<NewsArticleDTO> topLatest = newsArticleRepository
                .findPublishedArticles(
                        SystemConstants.NEWS_STATUS_PUBLISHED,
                        null,
                        "",
                        PageRequest.of(0, SystemConstants.NEWS_LATEST_TOP_LIMIT))
                .getContent()
                .stream()
                .map(this::mapToSummaryDTO)
                .collect(Collectors.toList());
        response.setLatestArticles(topLatest);

        // All articles (paginated & filterable)
        response.setAllArticles(getPublishedArticles(page, size, categoryId, keyword));

        // Most read articles
        List<NewsArticleDTO> mostRead = newsArticleRepository
                .findByStatusOrderByViewCountDescPublishedDateDesc(
                        SystemConstants.NEWS_STATUS_PUBLISHED,
                        PageRequest.of(0, SystemConstants.NEWS_MOST_READ_LIMIT))
                .stream()
                .map(this::mapToSummaryDTO)
                .collect(Collectors.toList());
        response.setMostReadArticles(mostRead);

        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public PaginatedRes<NewsArticleDTO> getPublishedArticles(int page, int size, Long categoryId, String keyword) {
        int safePage = Math.max(page, 0);
        int safeSize = size > 0 ? size : SystemConstants.DEFAULT_NEWS_PAGE_SIZE;
        String safeKeyword = keyword != null ? keyword.trim() : "";

        Page<NewsArticle> articlePage = newsArticleRepository.findPublishedArticles(
                SystemConstants.NEWS_STATUS_PUBLISHED,
                categoryId,
                safeKeyword,
                PageRequest.of(safePage, safeSize));

        List<NewsArticleDTO> items = articlePage.getContent().stream()
                .map(this::mapToSummaryDTO)
                .collect(Collectors.toList());

        return new PaginatedRes<>(
                items,
                articlePage.getNumber(),
                articlePage.getSize(),
                articlePage.getTotalElements(),
                articlePage.getTotalPages());
    }

    @Override
    @Transactional
    public NewsArticleDTO getPublishedArticleBySlug(String slug) {
        NewsArticle article = resolveArticleBySlugOrId(slug);
        if (article == null || article.getStatus() == null
                || article.getStatus() != SystemConstants.NEWS_STATUS_PUBLISHED) {
            throw new CustomBusinessException(ErrorCodes.NEWS_NOT_FOUND, TextBundle.getText("err.news.not.found"));
        }

        long nextViews = (article.getViewCount() != null ? article.getViewCount() : 0L) + 1L;
        article.setViewCount(nextViews);
        newsArticleRepository.save(article);

        return mapToDetailDTO(article, true);
    }

    @Override
    @Transactional(readOnly = true)
    public List<NewsCategoryDTO> getCategories() {
        return newsCategoryRepository.findByStatusOrderByIdNewsCategoryAsc(SystemConstants.STATUS_ACTIVE)
                .stream()
                .map(this::mapCategoryToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public NewsCategoryDTO createCategory(NewsCategoryRequestDTO request) {
        String cleanName = request.getName().trim();
        String baseSlug = SlugUtils.toSlug(cleanName);
        String uniqueSlug = ensureUniqueCategorySlug(baseSlug);

        NewsCategory category = new NewsCategory();
        category.setName(cleanName);
        category.setSlug(uniqueSlug);
        category.setBadgeTheme(
                request.getBadgeTheme() != null && !request.getBadgeTheme().isBlank()
                        ? request.getBadgeTheme().trim()
                        : SystemConstants.NEWS_BADGE_BLUE);
        category.setStatus(SystemConstants.STATUS_ACTIVE);

        category = newsCategoryRepository.save(category);
        return mapCategoryToDTO(category);
    }

    @Override
    @Transactional
    public void subscribeNewsletter(String email) {
        String normalizedEmail = email.trim().toLowerCase();
        if (newsletterSubscriberRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new CustomBusinessException(
                    ErrorCodes.NEWSLETTER_EMAIL_EXISTS,
                    TextBundle.getText("err.newsletter.email.exists"));
        }
        NewsletterSubscriber subscriber = new NewsletterSubscriber();
        subscriber.setEmail(normalizedEmail);
        subscriber.setStatus(SystemConstants.STATUS_ACTIVE);
        newsletterSubscriberRepository.save(subscriber);
    }

    @Override
    @Transactional(readOnly = true)
    public NewsStatsDTO getAdminStats() {
        NewsStatsDTO stats = new NewsStatsDTO();
        long total = newsArticleRepository.count();
        long published = newsArticleRepository.countByStatus(SystemConstants.NEWS_STATUS_PUBLISHED);
        long draft = newsArticleRepository.countByStatus(SystemConstants.NEWS_STATUS_DRAFT);
        long hidden = newsArticleRepository.countByStatus(SystemConstants.NEWS_STATUS_HIDDEN);

        LocalDateTime startOfMonth = LocalDateTime.now()
                .withDayOfMonth(1)
                .withHour(0)
                .withMinute(0)
                .withSecond(0)
                .withNano(0);
        long createdThisMonth = newsArticleRepository.countByCreateDateGreaterThanEqual(startOfMonth);
        Long totalViews = newsArticleRepository.sumTotalViews();

        double publishedPct = total > 0
                ? Math.round(((double) published / total) * PERCENT_SCALE * ROUNDING_TENTHS) / ROUNDING_TENTHS
                : 0.0;

        stats.setTotalArticles(total);
        stats.setNewArticlesThisMonth(createdThisMonth);
        stats.setPublishedArticles(published);
        stats.setPublishedPercentage(publishedPct);
        stats.setDraftArticles(draft);
        stats.setHiddenArticles(hidden);
        stats.setTotalViews(totalViews != null ? totalViews : 0L);

        return stats;
    }

    @Override
    @Transactional(readOnly = true)
    public PaginatedRes<NewsArticleDTO> getAdminArticles(
            String keyword, Long categoryId, Integer status, Pageable pageable) {
        String safeKeyword = keyword != null ? keyword.trim() : "";
        Page<NewsArticle> page = newsArticleRepository.findAdminArticles(safeKeyword, categoryId, status, pageable);

        List<NewsArticleDTO> items = page.getContent().stream()
                .map(article -> mapToDetailDTO(article, false))
                .collect(Collectors.toList());

        return new PaginatedRes<>(
                items,
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages());
    }

    @Override
    @Transactional(readOnly = true)
    public NewsArticleDTO getAdminArticleById(Long id) {
        NewsArticle article = newsArticleRepository.findById(id)
                .orElseThrow(() -> new CustomBusinessException(
                        ErrorCodes.NEWS_NOT_FOUND, TextBundle.getText("err.news.not.found")));
        return mapToDetailDTO(article, true);
    }

    @Override
    @Transactional
    public NewsArticleDTO createArticle(NewsArticleRequestDTO request, Long userId) {
        NewsArticle article = new NewsArticle();
        article.setCreateBy(userId);
        article.setUpdateBy(userId);
        applyRequestToEntity(article, request, null);
        article = newsArticleRepository.save(article);
        return mapToDetailDTO(article, false);
    }

    @Override
    @Transactional
    public NewsArticleDTO updateArticle(Long id, NewsArticleRequestDTO request, Long userId) {
        NewsArticle article = newsArticleRepository.findById(id)
                .orElseThrow(() -> new CustomBusinessException(
                        ErrorCodes.NEWS_NOT_FOUND, TextBundle.getText("err.news.not.found")));
        article.setUpdateBy(userId);
        applyRequestToEntity(article, request, id);
        article = newsArticleRepository.save(article);
        return mapToDetailDTO(article, false);
    }

    @Override
    @Transactional
    public NewsArticleDTO updateArticleStatus(Long id, Integer status, Long userId) {
        NewsArticle article = newsArticleRepository.findById(id)
                .orElseThrow(() -> new CustomBusinessException(
                        ErrorCodes.NEWS_NOT_FOUND, TextBundle.getText("err.news.not.found")));
        article.setStatus(status);
        article.setUpdateBy(userId);
        if (status != null && status == SystemConstants.NEWS_STATUS_PUBLISHED && article.getPublishedDate() == null) {
            article.setPublishedDate(LocalDateTime.now());
        }
        article = newsArticleRepository.save(article);
        return mapToDetailDTO(article, false);
    }

    @Override
    @Transactional
    public void deleteArticle(Long id) {
        NewsArticle article = newsArticleRepository.findById(id)
                .orElseThrow(() -> new CustomBusinessException(
                        ErrorCodes.NEWS_NOT_FOUND, TextBundle.getText("err.news.not.found")));
        newsArticleRepository.delete(article);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductDTO> getAvailableProductsForSuggestion() {
        return productRepository.findAll().stream()
                .filter(p -> p.getStatus() == null || p.getStatus() == SystemConstants.STATUS_ACTIVE)
                .map(this::mapProductToCardDTO)
                .collect(Collectors.toList());
    }

    private void applyRequestToEntity(NewsArticle article, NewsArticleRequestDTO request, Long currentId) {
        String cleanTitle = request.getTitle().trim();
        article.setTitle(cleanTitle);
        article.setSlug(ensureUniqueArticleSlug(SlugUtils.toSlug(cleanTitle), currentId));
        article.setSummary(request.getSummary() != null ? request.getSummary().trim() : null);
        article.setContent(request.getContent());
        article.setThumbnailUrl(request.getThumbnailUrl());
        article.setImageCaption(request.getImageCaption());
        article.setMedicalNote(request.getMedicalNote());
        article.setAuthorName(
                request.getAuthorName() != null && !request.getAuthorName().isBlank()
                        ? request.getAuthorName().trim()
                        : TextBundle.getText("label.news.default.author"));
        article.setAuthorAvatar(request.getAuthorAvatar());

        if (request.getCategoryId() != null) {
            NewsCategory category = newsCategoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new CustomBusinessException(
                            ErrorCodes.NEWS_CATEGORY_NOT_FOUND,
                            TextBundle.getText("err.news.category.not.found")));
            article.setCategory(category);
        } else {
            article.setCategory(null);
        }

        if (request.getTags() != null && !request.getTags().isEmpty()) {
            String joinedTags = request.getTags().stream()
                    .filter(t -> t != null && !t.isBlank())
                    .map(t -> t.trim().replaceFirst("^#+", ""))
                    .collect(Collectors.joining(","));
            article.setTags(joinedTags);
        } else {
            article.setTags(null);
        }

        if (request.getReadingMinutes() != null && request.getReadingMinutes() > 0) {
            article.setReadingMinutes(request.getReadingMinutes());
        } else {
            article.setReadingMinutes(estimateReadingMinutes(request.getContent()));
        }

        article.setIsFeatured(Boolean.TRUE.equals(request.getIsFeatured()));

        if (request.getStatus() != null) {
            article.setStatus(request.getStatus());
        } else if (article.getStatus() == null) {
            article.setStatus(SystemConstants.NEWS_STATUS_PUBLISHED);
        }

        if (article.getStatus() == SystemConstants.NEWS_STATUS_PUBLISHED && article.getPublishedDate() == null) {
            article.setPublishedDate(LocalDateTime.now());
        }

        if (request.getSuggestedProductIds() != null && !request.getSuggestedProductIds().isEmpty()) {
            List<Product> products = productRepository.findAllById(request.getSuggestedProductIds());
            article.setSuggestedProducts(products);
        } else {
            article.setSuggestedProducts(new ArrayList<>());
        }
    }

    private int estimateReadingMinutes(String htmlContent) {
        if (htmlContent == null || htmlContent.isBlank()) {
            return SystemConstants.DEFAULT_READING_MINUTES;
        }
        String plain = htmlContent.replaceAll("<[^>]+>", " ").trim();
        if (plain.isEmpty()) {
            return SystemConstants.DEFAULT_READING_MINUTES;
        }
        int wordCount = plain.split("\\s+").length;
        return Math.max(1, (int) Math.ceil((double) wordCount / SystemConstants.WORDS_PER_MINUTE));
    }

    private String ensureUniqueArticleSlug(String baseSlug, Long currentId) {
        String candidateBase = (baseSlug == null || baseSlug.isBlank()) ? "bai-viet" : baseSlug;
        String candidate = candidateBase;
        int suffix = 1;
        while (true) {
            NewsArticle existing = newsArticleRepository.findBySlug(candidate).orElse(null);
            if (existing == null || (currentId != null && existing.getIdArticle().equals(currentId))) {
                return candidate;
            }
            suffix++;
            candidate = candidateBase + "-" + suffix;
        }
    }

    private String ensureUniqueCategorySlug(String baseSlug) {
        String candidateBase = (baseSlug == null || baseSlug.isBlank()) ? "danh-muc" : baseSlug;
        String candidate = candidateBase;
        int suffix = 1;
        while (newsCategoryRepository.existsBySlug(candidate)) {
            suffix++;
            candidate = candidateBase + "-" + suffix;
        }
        return candidate;
    }

    private NewsArticle resolveArticleBySlugOrId(String slugOrId) {
        if (slugOrId == null || slugOrId.isBlank()) {
            return null;
        }
        NewsArticle bySlug = newsArticleRepository.findBySlug(slugOrId.trim()).orElse(null);
        if (bySlug != null) {
            return bySlug;
        }
        try {
            Long id = Long.parseLong(slugOrId.trim());
            return newsArticleRepository.findById(id).orElse(null);
        } catch (NumberFormatException ignored) {
            return null;
        }
    }

    private NewsCategoryDTO mapCategoryToDTO(NewsCategory category) {
        return new NewsCategoryDTO(
                category.getIdNewsCategory(),
                category.getName(),
                category.getSlug(),
                category.getBadgeTheme() != null ? category.getBadgeTheme() : SystemConstants.NEWS_BADGE_BLUE);
    }

    private NewsArticleDTO mapToSummaryDTO(NewsArticle article) {
        NewsArticleDTO dto = new NewsArticleDTO();
        populateBaseFields(article, dto);
        return dto;
    }

    private NewsArticleDTO mapToDetailDTO(NewsArticle article, boolean includeRelations) {
        NewsArticleDTO dto = new NewsArticleDTO();
        populateBaseFields(article, dto);
        dto.setContent(article.getContent());
        dto.setImageCaption(article.getImageCaption());
        dto.setMedicalNote(article.getMedicalNote());

        if (article.getSuggestedProducts() != null) {
            dto.setSuggestedProductIds(article.getSuggestedProducts().stream()
                    .map(Product::getIdProduct)
                    .collect(Collectors.toList()));
        } else {
            dto.setSuggestedProductIds(Collections.emptyList());
        }

        if (includeRelations) {
            Long categoryId = article.getCategory() != null ? article.getCategory().getIdNewsCategory() : null;
            List<NewsArticleDTO> related = newsArticleRepository.findRelatedArticles(
                            SystemConstants.NEWS_STATUS_PUBLISHED,
                            article.getIdArticle(),
                            categoryId,
                            PageRequest.of(0, SystemConstants.NEWS_RELATED_LIMIT))
                    .stream()
                    .map(this::mapToSummaryDTO)
                    .collect(Collectors.toList());
            dto.setRelatedArticles(related);

            List<Product> productsToShow = new ArrayList<>();
            if (article.getSuggestedProducts() != null && !article.getSuggestedProducts().isEmpty()) {
                productsToShow.addAll(article.getSuggestedProducts());
            } else {
                List<Product> fallbackProducts = productRepository
                        .findAll(PageRequest.of(0, SystemConstants.NEWS_SUGGESTED_PRODUCTS_LIMIT))
                        .getContent();
                productsToShow.addAll(fallbackProducts);
            }
            dto.setSuggestedProducts(productsToShow.stream()
                    .limit(SystemConstants.NEWS_SUGGESTED_PRODUCTS_LIMIT)
                    .map(this::mapProductToCardDTO)
                    .collect(Collectors.toList()));
        }

        return dto;
    }

    private void populateBaseFields(NewsArticle article, NewsArticleDTO dto) {
        dto.setId(article.getIdArticle());
        long codeNum = SystemConstants.ARTICLE_CODE_OFFSET
                + (article.getIdArticle() != null ? article.getIdArticle() : 0L);
        dto.setArticleCode(SystemConstants.ARTICLE_CODE_PREFIX + codeNum);
        dto.setTitle(article.getTitle());
        dto.setSlug(article.getSlug());
        dto.setSummary(article.getSummary());
        dto.setThumbnailUrl(article.getThumbnailUrl());
        dto.setAuthorName(article.getAuthorName());
        dto.setAuthorAvatar(article.getAuthorAvatar());
        dto.setReadingMinutes(
                article.getReadingMinutes() != null
                        ? article.getReadingMinutes()
                        : SystemConstants.DEFAULT_READING_MINUTES);
        dto.setViewCount(article.getViewCount() != null ? article.getViewCount() : 0L);
        dto.setIsFeatured(Boolean.TRUE.equals(article.getIsFeatured()));
        dto.setStatus(article.getStatus());
        dto.setPublishedDate(article.getPublishedDate() != null ? article.getPublishedDate() : article.getCreateDate());
        dto.setCreateDate(article.getCreateDate());
        dto.setUpdateDate(article.getUpdateDate());

        if (article.getCategory() != null) {
            dto.setCategoryId(article.getCategory().getIdNewsCategory());
            dto.setCategoryName(article.getCategory().getName());
            dto.setCategorySlug(article.getCategory().getSlug());
            dto.setCategoryBadgeTheme(
                    article.getCategory().getBadgeTheme() != null
                            ? article.getCategory().getBadgeTheme()
                            : SystemConstants.NEWS_BADGE_BLUE);
        } else {
            dto.setCategoryName(TextBundle.getText("label.news.default.category"));
            dto.setCategoryBadgeTheme(SystemConstants.NEWS_BADGE_BLUE);
        }

        if (article.getTags() != null && !article.getTags().isBlank()) {
            dto.setTags(Arrays.stream(article.getTags().split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .collect(Collectors.toList()));
        } else {
            dto.setTags(Collections.emptyList());
        }
    }

    private ProductDTO mapProductToCardDTO(Product product) {
        ProductDTO dto = new ProductDTO();
        dto.setId(product.getIdProduct());
        dto.setName(product.getName());
        dto.setSku(product.getSku());
        dto.setSlug(SlugUtils.toProductSlug(product));
        dto.setBrand(product.getBrand());
        dto.setPrice(product.getPrice());
        dto.setQuantity(product.getQuantity());
        dto.setStatus(product.getStatus());

        if (product.getCategory() != null) {
            dto.setCategoryId(product.getCategory().getIdCategory());
            dto.setCategoryName(product.getCategory().getName());
        }
        if (product.getUnit() != null) {
            dto.setUnitId(product.getUnit().getIdUnit());
            dto.setUnitName(product.getUnit().getName());
        } else {
            dto.setUnitName(TextBundle.getText("label.unit.default"));
        }

        if (product.getImages() != null && !product.getImages().isEmpty()) {
            String primaryUrl = product.getImages().stream()
                    .sorted(Comparator.comparing((ProductImage img) -> !Boolean.TRUE.equals(img.getPrimaryImage()))
                            .thenComparing(img -> img.getSortOrder() != null ? img.getSortOrder() : 0))
                    .map(ProductImage::getUrlImage)
                    .filter(url -> url != null && !url.isBlank())
                    .findFirst()
                    .orElse(null);
            dto.setImageUrl(primaryUrl);
        }

        if (product.getPromotion() != null && product.getPrice() != null) {
            Promotion promo = product.getPromotion();
            LocalDateTime now = LocalDateTime.now();
            boolean activePromo = (promo.getStartDate() == null || promo.getStartDate().isBefore(now))
                    && (promo.getEndDate() == null || promo.getEndDate().isAfter(now))
                    && promo.getStatus() != null
                    && promo.getStatus() == SystemConstants.STATUS_ACTIVE
                    && promo.getPromotionValue() != null;
            if (activePromo) {
                BigDecimal discountFactor = BigDecimal.ONE.subtract(
                        promo.getPromotionValue().divide(BigDecimal.valueOf(PERCENT_SCALE), 4, RoundingMode.HALF_UP));
                dto.setPromotionPrice(product.getPrice().multiply(discountFactor).setScale(0, RoundingMode.HALF_UP));
            }
        }

        return dto;
    }
}
