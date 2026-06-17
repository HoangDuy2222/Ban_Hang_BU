package com.ioc.internship.config;

import com.ioc.internship.entity.*;
import com.ioc.internship.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final OrderDetailRepository orderDetailRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;
    private final PromotionRepository promotionRepository;
    private final RoleRepository roleRepository;

    public DatabaseSeeder(ProductRepository productRepository,
            CategoryRepository categoryRepository,
            UserRepository userRepository,
            OrderRepository orderRepository,
            OrderDetailRepository orderDetailRepository,
            ReviewRepository reviewRepository,
            PasswordEncoder passwordEncoder,
            PromotionRepository promotionRepository,
            RoleRepository roleRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.orderDetailRepository = orderDetailRepository;
        this.reviewRepository = reviewRepository;
        this.passwordEncoder = passwordEncoder;
        this.promotionRepository = promotionRepository;
        this.roleRepository = roleRepository;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        // 1. Seed Category if none exists
        Category category = categoryRepository.findAll().stream().findFirst().orElse(null);
        if (category == null) {
            category = new Category();
            category.setName("Medicines");
            category.setDescription("Medicines Category");
            category = categoryRepository.save(category);
        }

        // 2. Seed Promotion if none exists
        Promotion promotion = promotionRepository.findAll().stream().findFirst().orElse(null);
        if (promotion == null) {
            promotion = new Promotion();
            promotion.setName("Flash Sale Hè 2026");
            promotion.setDescription("Giảm giá cực sốc lên đến 50% cho các sản phẩm chăm sóc sức khỏe.");
            promotion.setPromotionValue(new BigDecimal("50"));
            promotion.setStartDate(LocalDateTime.now().minusDays(1));
            promotion.setEndDate(LocalDateTime.now().plusMonths(1));
            promotion = promotionRepository.save(promotion);
        }

        // 3. Seed Products
        String skuAug = "SS-AUG-625";
        Product augmentin = productRepository.findAll().stream()
                .filter(p -> skuAug.equals(p.getSku()))
                .findFirst()
                .orElse(null);

        if (augmentin == null) {
            augmentin = new Product();
            augmentin.setName("Augmentin 625mg (Amoxicillin/Clavulanate)");
            augmentin.setSku(skuAug);
            augmentin.setOrigin("Anh Quốc");
            augmentin.setBrand("GSK");
            augmentin.setPrice(new BigDecimal("185000"));
            augmentin.setPromotionPrice(new BigDecimal("159000"));
            augmentin.setQuantity(2850);
            augmentin.setStar(5);
            augmentin.setDescription(
                    "Augmentin 625mg là một loại kháng sinh phổ rộng, sự kết hợp giữa Amoxicillin và Acid Clavulanic. Sự kết hợp này giúp thuốc chống lại các loại vi khuẩn có khả năng tiết ra men beta-lactamase, từ đó mở rộng hiệu quả điều trị đối với nhiều chủng vi khuẩn đã kháng thuốc Amoxicillin đơn thuần.");
            augmentin.setDetail(
                    "Chỉ định:\n• Nhiễm khuẩn đường hô hấp trên: Viêm xoang, viêm tai giữa, viêm amidan.\n• Nhiễm khuẩn đường hô hấp dưới: Viêm phế quản cấp và mãn tính, viêm phổi thùy.\n• Nhiễm khuẩn đường tiết niệu - sinh dục: Viêm bàng quang, viêm niệu đạo, viêm bể thận.\n• Nhiễm khuẩn da và mô mềm: Nhọt, áp xe, nhiễm khuẩn vết thương.");
            augmentin.setCategory(category);
            augmentin.setPromotion(promotion);

            // Saved product first
            augmentin = productRepository.save(augmentin);

            // Seed price tiers
            List<PriceList> tiers = new ArrayList<>();

            PriceList tier1 = new PriceList();
            tier1.setProduct(augmentin);
            tier1.setPriceType("wholesale_10");
            tier1.setSellingPrice(new BigDecimal("172000"));
            tier1.setMinQuantity(10);
            tier1.setMaxQuantity(49);
            tiers.add(tier1);

            PriceList tier2 = new PriceList();
            tier2.setProduct(augmentin);
            tier2.setPriceType("wholesale_50");
            tier2.setSellingPrice(new BigDecimal("165000"));
            tier2.setMinQuantity(50);
            tier2.setMaxQuantity(99);
            tiers.add(tier2);

            PriceList tier3 = new PriceList();
            tier3.setProduct(augmentin);
            tier3.setPriceType("wholesale_100");
            tier3.setSellingPrice(new BigDecimal("157000"));
            tier3.setMinQuantity(100);
            tier3.setMaxQuantity(null);
            tiers.add(tier3);

            augmentin.setPriceLists(tiers);

            // Seed images
            List<ProductImage> images = new ArrayList<>();
            String[] urls = {
                    "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae"
            };

            for (int i = 0; i < urls.length; i++) {
                ProductImage img = new ProductImage();
                img.setProduct(augmentin);
                img.setUrlImage(urls[i]);
                img.setPrimaryImage(i == 0);
                img.setSortOrder(i);
                images.add(img);
            }
            augmentin.setImages(images);

            // Save all relationships
            augmentin = productRepository.save(augmentin);
        }

        String skuStr = "SS-STR-COOL";
        Product strepsils = productRepository.findAll().stream()
                .filter(p -> skuStr.equals(p.getSku()))
                .findFirst()
                .orElse(null);

        if (strepsils == null) {
            strepsils = new Product();
            strepsils.setName("Kẹo ngậm ho Strepsils Cool");
            strepsils.setSku(skuStr);
            strepsils.setOrigin("Thái Lan");
            strepsils.setBrand("Reckitt Benckiser");
            strepsils.setPrice(new BigDecimal("35000"));
            strepsils.setPromotionPrice(new BigDecimal("35000"));
            strepsils.setQuantity(1500);
            strepsils.setStar(5);
            strepsils.setDescription("Strepsils Cool chứa các hoạt chất kháng khuẩn giúp giảm đau họng hiệu quả.");
            strepsils.setDetail("Chỉ định:\n• Làm dịu các triệu chứng đau họng, rát họng.");
            strepsils.setCategory(category);

            List<ProductImage> images = new ArrayList<>();
            ProductImage img = new ProductImage();
            img.setProduct(strepsils);
            img.setUrlImage("https://images.unsplash.com/photo-1584017911766-d451b3d0e843");
            img.setPrimaryImage(true);
            img.setSortOrder(0);
            images.add(img);
            strepsils.setImages(images);

            productRepository.save(strepsils);
        }

        String skuDec = "SS-DEC-FORTE";
        Product decolgen = productRepository.findAll().stream()
                .filter(p -> skuDec.equals(p.getSku()))
                .findFirst()
                .orElse(null);

        if (decolgen == null) {
            decolgen = new Product();
            decolgen.setName("Thuốc cảm cúm Decolgen Forte");
            decolgen.setSku(skuDec);
            decolgen.setOrigin("Việt Nam");
            decolgen.setBrand("United Pharma");
            decolgen.setPrice(new BigDecimal("115000"));
            decolgen.setPromotionPrice(new BigDecimal("115000"));
            decolgen.setQuantity(2000);
            decolgen.setStar(4);
            decolgen.setDescription("Decolgen Forte là thuốc điều trị các triệu chứng cảm cúm, nghẹt mũi, sổ mũi.");
            decolgen.setDetail("Chỉ định:\n• Điều trị cảm cúm, sốt, nhức đầu, sổ mũi.");
            decolgen.setCategory(category);

            List<ProductImage> images = new ArrayList<>();
            ProductImage img = new ProductImage();
            img.setProduct(decolgen);
            img.setUrlImage("https://images.unsplash.com/photo-1523275335684-37898b6baf30");
            img.setPrimaryImage(true);
            img.setSortOrder(0);
            images.add(img);
            decolgen.setImages(images);

            productRepository.save(decolgen);
        }

        // 4. Seed a test user if none exists
        User user = userRepository.findByEmail("student@gmail.com").orElse(null);
        if (user == null) {
            user = new User();
            user.setEmail("student@gmail.com");
            user.setFullName("Nguyễn Sinh Viên");
            user.setPassword(passwordEncoder.encode("student123"));
            Role defaultRole = roleRepository.findByRoleName("ROLE_USER")
                    .orElseGet(() -> roleRepository.save(new Role("ROLE_USER")));
            user.setRoles(Collections.singleton(defaultRole));
            user = userRepository.save(user);
        }

        // 5. Seed a completed order for the user so they can review Augmentin
        List<Order> orders = orderRepository.findByUser_Id(user.getId());
        boolean hasAugmentinOrder = false;
        for (Order o : orders) {
            if (o.getOrderDetails() != null) {
                for (OrderDetail od : o.getOrderDetails()) {
                    if (od.getProduct() != null && skuAug.equals(od.getProduct().getSku())) {
                        hasAugmentinOrder = true;
                        break;
                    }
                }
            }
        }

        OrderDetail orderDetailForReview = null;
        if (!hasAugmentinOrder) {
            Order order = new Order();
            order.setUser(user);
            order.setOrderType("RETAIL");
            order.setSubtotal(new BigDecimal("185000"));
            order.setDiscountPrice(BigDecimal.ZERO);
            order.setTotalPrice(new BigDecimal("185000"));
            order.setStatus(4); // 4 = Completed (Mua thành công)
            order.setStatusDate(LocalDateTime.now().minusDays(2));
            order.setNote("Đơn hàng mẫu hoàn thành để thử nghiệm tính năng đánh giá");
            order = orderRepository.save(order);

            OrderDetail od = new OrderDetail();
            od.setOrder(order);
            od.setProduct(augmentin);
            od.setProductName(augmentin.getName());
            od.setQuantity(1);
            od.setUnitPrice(new BigDecimal("185000"));
            od.setLineTotal(new BigDecimal("185000"));
            orderDetailForReview = orderDetailRepository.save(od);
        } else {
            // Find existing order detail
            for (Order o : orders) {
                if (o.getOrderDetails() != null) {
                    for (OrderDetail od : o.getOrderDetails()) {
                        if (od.getProduct() != null && skuAug.equals(od.getProduct().getSku())) {
                            orderDetailForReview = od;
                            break;
                        }
                    }
                }
            }
        }

        // 6. Seed a review for Augmentin in DB
        if (orderDetailForReview != null) {
            boolean reviewExists = reviewRepository.existsByOrderDetail_IdOrderDetail(orderDetailForReview.getIdOrderDetail());
            if (!reviewExists) {
                Review r1 = new Review();
                r1.setUser(user);
                r1.setOrderDetail(orderDetailForReview);
                r1.setStar(5);
                r1.setComment("Giao hàng rất nhanh, đóng gói cẩn thận. Thuốc có date mới, mình rất yên tâm khi mua tại PharmaFlow.");
                reviewRepository.save(r1);
            }
        }
    }
}
