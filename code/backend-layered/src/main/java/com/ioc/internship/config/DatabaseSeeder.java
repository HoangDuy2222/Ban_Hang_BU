package com.ioc.internship.config;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.utils.SlugUtils;
import com.ioc.internship.entity.*;
import com.ioc.internship.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Component
@ConditionalOnProperty(name = "app.seeder.enabled", havingValue = "true", matchIfMissing = true)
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
    private final NewsCategoryRepository newsCategoryRepository;
    private final NewsArticleRepository newsArticleRepository;

    public DatabaseSeeder(ProductRepository productRepository,
            CategoryRepository categoryRepository,
            UserRepository userRepository,
            OrderRepository orderRepository,
            OrderDetailRepository orderDetailRepository,
            ReviewRepository reviewRepository,
            PasswordEncoder passwordEncoder,
            PromotionRepository promotionRepository,
            RoleRepository roleRepository,
            NewsCategoryRepository newsCategoryRepository,
            NewsArticleRepository newsArticleRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.orderDetailRepository = orderDetailRepository;
        this.reviewRepository = reviewRepository;
        this.passwordEncoder = passwordEncoder;
        this.promotionRepository = promotionRepository;
        this.roleRepository = roleRepository;
        this.newsCategoryRepository = newsCategoryRepository;
        this.newsArticleRepository = newsArticleRepository;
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
            Role defaultRole = roleRepository.findByRoleName(SystemConstants.DEFAULT_ROLE)
                    .orElseGet(() -> roleRepository.save(new Role(SystemConstants.DEFAULT_ROLE)));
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
            order.setOrderType(SystemConstants.ORDER_TYPE_RETAIL);
            order.setSubtotal(new BigDecimal("185000"));
            order.setDiscountPrice(BigDecimal.ZERO);
            order.setTotalPrice(new BigDecimal("185000"));
            order.setStatus(SystemConstants.ORDER_STATUS_COMPLETED);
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

        // 7. Seed News Categories & Articles if empty
        seedNewsIfEmpty(augmentin, strepsils, decolgen);
    }

    private void seedNewsIfEmpty(Product... products) {
        if (newsArticleRepository.count() > 0) {
            return;
        }

        NewsCategory catNewDrug = getOrCreateNewsCategory("Dược phẩm mới", SystemConstants.NEWS_BADGE_BLUE);
        NewsCategory catWholesale = getOrCreateNewsCategory("Tin tức ngành sỉ", SystemConstants.NEWS_BADGE_BLUE);
        NewsCategory catHealth = getOrCreateNewsCategory("Sức khỏe đời sống", SystemConstants.NEWS_BADGE_GREEN);
        NewsCategory catMedical = getOrCreateNewsCategory("Kiến thức Y khoa", SystemConstants.NEWS_BADGE_BLUE);
        NewsCategory catUsage = getOrCreateNewsCategory("Hướng dẫn sử dụng thuốc", SystemConstants.NEWS_BADGE_BLUE);
        NewsCategory catPromo = getOrCreateNewsCategory("Khuyến mãi & Sự kiện", SystemConstants.NEWS_BADGE_ORANGE);

        List<Product> suggested = new ArrayList<>();
        for (Product p : products) {
            if (p != null) {
                suggested.add(p);
            }
        }

        // Article 1: Main Featured
        createSeedArticle(
                "Chuẩn hóa quy trình bảo quản vắc-xin và sinh phẩm y tế theo tiêu chuẩn GSP mới nhất",
                "Khám phá các giải pháp chuỗi cung ứng lạnh tự động giúp duy trì độ ổn định hoạt chất tối đa, đảm bảo an toàn tuyệt đối từ kho sỉ đến tay người bệnh.",
                "<p>Hệ thống bảo quản lạnh (Cold Chain) đóng vai trò quyết định đối với chất lượng vắc-xin và sinh phẩm y tế trong toàn bộ chuỗi cung ứng dược phẩm hiện đại.</p>" +
                "<h2>1. Tiêu chuẩn GSP đối với kho lạnh dược phẩm</h2>" +
                "<p>Theo quy định Thực hành tốt bảo quản thuốc (GSP), nhiệt độ kho lạnh bảo quản vắc-xin phải luôn duy trì ổn định trong ngưỡng từ 2°C đến 8°C với hệ thống giám sát tự động 24/7 và cảnh báo tức thời khi có sai lệch.</p>" +
                "<h2>2. Ứng dụng cảm biến IoT trong vận chuyển sỉ</h2>" +
                "<ul><li><strong>Giám sát thời gian thực:</strong> Theo dõi nhiệt độ và độ ẩm liên tục trên từng thùng bảo ôn chuyên dụng.</li>" +
                "<li><strong>Truy xuất nguồn gốc minh bạch:</strong> Mọi bản ghi nhiệt độ được lưu trữ điện tử phục vụ kiểm định GPP/GDP.</li>" +
                "<li><strong>Dự phòng nguồn điện kép:</strong> Hệ thống máy phát tự động kích hoạt sau 5 giây khi mất điện lưới.</li></ul>" +
                "<h2>3. Quy trình tiếp nhận tại nhà thuốc đối tác</h2>" +
                "<p>Dược sĩ phụ trách cần kiểm tra chỉ thị nhiệt độ (VVM) và biên bản bàn giao chuỗi lạnh ngay khi nhận hàng trước khi đưa vào tủ mát chuyên dụng tại nhà thuốc.</p>",
                "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=1200&q=80",
                "Hệ thống giám sát nhiệt độ tự động đảm bảo chất lượng sinh phẩm y tế đạt chuẩn GSP.",
                "Tuyệt đối không để vắc-xin tiếp xúc trực tiếp với đá khô hoặc ngăn đông gây đóng băng làm mất hoạt tính sinh học.",
                "DS. Nguyễn Minh Tuấn",
                catNewDrug,
                "BảoQuảnThuốc,TiêuChuẩnGSP,ChuỗiCungỨngLạnh,DShopHybrid",
                5,
                4210L,
                true,
                SystemConstants.NEWS_STATUS_PUBLISHED,
                LocalDateTime.now().minusDays(2),
                suggested
        );

        // Article 2: Sub-featured 1
        createSeedArticle(
                "Tối ưu hóa tồn kho nhà thuốc với hệ thống đặt hàng sỉ trực tuyến",
                "Số hóa quy trình nhập hàng, theo dõi hạn dùng và dự báo nhu cầu theo mùa cho nhà thuốc hiện đại.",
                "<p>Quản lý tồn kho hiệu quả giúp nhà thuốc giảm thiểu tỷ lệ thuốc cận hạn và tối ưu dòng tiền luân chuyển hàng tháng.</p>" +
                "<h2>1. Bài toán tồn kho của nhà thuốc truyền thống</h2>" +
                "<p>Việc đặt hàng thủ công qua nhiều đầu mối dễ dẫn đến thiếu hụt thuốc thiết yếu mùa dịch hoặc tồn đọng hàng chậm luân chuyển.</p>" +
                "<h2>2. Nguyên tắc FEFO trong quản trị kho dược</h2>" +
                "<ul><li><strong>First Expired - First Out:</strong> Ưu tiên xuất bán các lô có hạn sử dụng gần nhất.</li>" +
                "<li><strong>Định mức tồn kho an toàn:</strong> Thiết lập ngưỡng cảnh báo tự động cho nhóm thuốc kê đơn và OTC chủ lực.</li></ul>" +
                "<h2>3. Lợi ích khi kết nối nền tảng phân phối sỉ DShop</h2>" +
                "<p>Nhà thuốc dễ dàng tra cứu bảng giá sỉ theo bậc số lượng, kiểm tra lô - hạn dùng minh bạch và nhận hàng nhanh kèm đầy đủ hóa đơn chứng từ GPP.</p>",
                "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=80",
                "Số hóa quy trình nhập sỉ giúp nhà thuốc chủ động nguồn hàng đạt chuẩn GDP.",
                "Luôn đối chiếu số lô sản xuất và hạn dùng trên bao bì thực tế với phiếu xuất kho điện tử khi nhập hàng.",
                "DS. Lê Thu Hà",
                catWholesale,
                "QuảnLýNhàThuốc,ĐặtHàngSỉ,TốiƯuTồnKho,GPP",
                4,
                2890L,
                true,
                SystemConstants.NEWS_STATUS_PUBLISHED,
                LocalDateTime.now().minusDays(4),
                suggested
        );

        // Article 3: Sub-featured 2 + Latest
        createSeedArticle(
                "Kiểm soát huyết áp và phòng ngừa biến chứng tim mạch mùa nắng nóng",
                "Các biện pháp dinh dưỡng, vận động và theo dõi chỉ số huyết áp tại nhà giúp người cao tuổi duy trì sức khỏe ổn định.",
                "<p>Thời tiết nắng nóng kéo dài gây giãn mạch ngoại vi, mất nước và điện giải, làm tăng nguy cơ dao động huyết áp đột ngột ở người cao tuổi.</p>" +
                "<h2>1. Vì sao huyết áp dễ biến động trong mùa nắng nóng?</h2>" +
                "<p>Sự chênh lệch nhiệt độ lớn giữa phòng điều hòa và môi trường bên ngoài khiến mạch máu co giãn đột ngột, tạo áp lực lớn lên hệ tim mạch.</p>" +
                "<h2>2. Nguyên tắc theo dõi huyết áp tại nhà</h2>" +
                "<ul><li><strong>Đo đúng tư thế:</strong> Nghỉ ngơi ít nhất 5 phút trước khi đo, đặt vòng bít ngang mức tim.</li>" +
                "<li><strong>Ghi nhật ký huyết áp:</strong> Đo cố định 2 lần mỗi ngày vào buổi sáng sau khi thức dậy và buổi tối trước khi ngủ.</li>" +
                "<li><strong>Uống thuốc đều đặn:</strong> Không tự ý ngưng hoặc giảm liều thuốc hạ áp khi thấy chỉ số tạm ổn định.</li></ul>" +
                "<h2>3. Chế độ dinh dưỡng và bù nước hợp lý</h2>" +
                "<p>Giảm lượng muối natri dưới 5g/ngày, tăng cường rau xanh giàu kali và chia nhỏ lượng nước uống đều đặn trong ngày.</p>",
                "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80",
                "Đo huyết áp định kỳ tại nhà giúp phát hiện sớm nguy cơ tim mạch.",
                "Người bệnh tăng huyết áp tuyệt đối không tự ý ngưng thuốc điều trị duy trì mà không có chỉ định của bác sĩ chuyên khoa.",
                "BS. Trần Quốc Bảo",
                catHealth,
                "TimMạch,KiểmSoátHuyếtÁp,NgườiCaoTuổi,SứcKhỏeĐờiSống",
                5,
                3120L,
                true,
                SystemConstants.NEWS_STATUS_PUBLISHED,
                LocalDateTime.now().minusDays(6),
                suggested
        );

        // Article 4: Detailed Antibiotic Guide (matches Image 2!)
        createSeedArticle(
                "Hướng dẫn sử dụng kháng sinh an toàn và đúng cách tại nhà: Những nguyên tắc vàng từ Dược sĩ",
                "Kháng sinh là một trong những phát minh vĩ đại nhất của y học hiện đại, giúp điều trị hiệu quả các bệnh nhiễm khuẩn. Tuy nhiên, việc tự ý mua và sử dụng kháng sinh đang trở thành nguyên nhân hàng đầu dẫn đến kháng thuốc.",
                "<p>Kháng sinh là một trong những phát minh vĩ đại nhất của y học hiện đại, giúp điều trị hiệu quả các bệnh nhiễm khuẩn. Tuy nhiên, việc tự ý mua và sử dụng kháng sinh không theo chỉ định đang trở thành nguyên nhân hàng đầu dẫn đến tình trạng kháng thuốc nguy hiểm.</p>" +
                "<h2>1. Hiểu đúng về cơ chế hoạt động của kháng sinh</h2>" +
                "<p>Kháng sinh chỉ có tác dụng tiêu diệt hoặc ức chế sự phát triển của <strong>vi khuẩn</strong>, hoàn toàn không có tác dụng đối với virus (như cảm cúm thông thường, sốt xuất huyết hay COVID-19). Việc dùng kháng sinh khi bị nhiễm virus không những không giúp bệnh nhanh khỏi mà còn gây tiêu diệt các lợi khuẩn đường ruột.</p>" +
                "<h2>2. 5 nguyên tắc vàng khi sử dụng kháng sinh tại nhà</h2>" +
                "<ul><li><strong>Chỉ dùng khi có đơn của bác sĩ:</strong> Tuyệt đối không tự ý mua thuốc theo kinh nghiệm cá nhân hoặc dùng lại đơn thuốc cũ.</li>" +
                "<li><strong>Uống đủ liều và đúng thời gian:</strong> Ngay cả khi các triệu chứng đã thuyên giảm sau 2–3 ngày, bạn vẫn phải uống hết liệu trình được kê để tiêu diệt triệt để vi khuẩn.</li>" +
                "<li><strong>Tuân thủ khoảng cách giữa các liều:</strong> Ví dụ, thuốc uống 2 lần/ngày cần cách nhau đều đặn 12 giờ để duy trì nồng độ thuốc ổn định trong máu.</li>" +
                "<li><strong>Không chia sẻ thuốc cho người khác:</strong> Mỗi bệnh nhân có thể trạng, cân nặng và loại vi khuẩn gây bệnh khác nhau.</li>" +
                "<li><strong>Theo dõi tác dụng phụ:</strong> Báo ngay cho bác sĩ hoặc dược sĩ nếu xuất hiện dấu hiệu dị ứng như nổi mề đay, khó thở hoặc tiêu chảy kéo dài.</li></ul>" +
                "<h2>3. Cách bảo quản thuốc an toàn</h2>" +
                "<p>Thuốc kháng sinh cần được bảo quản ở nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp và độ ẩm cao (không để trong phòng tắm). Đối với kháng sinh dạng hỗn dịch pha sẵn cho trẻ em, cần tuân thủ nghiêm ngặt thời gian sử dụng sau khi pha (thường từ 7–14 ngày trong ngăn mát tủ lạnh).</p>",
                "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=1200&q=80",
                "Tuân thủ đúng liều lượng và thời gian dùng thuốc là yếu tố then chốt giúp ngăn ngừa tình trạng kháng kháng sinh.",
                "Không nghiền nát hoặc bẻ đôi các loại viên nén bao phim, viên nang giải phóng chậm trừ khi có hướng dẫn cụ thể từ dược sĩ. Việc làm hỏng cấu trúc viên thuốc có thể làm thay đổi tốc độ hấp thu và gây kích ứng niêm mạc dạ dày.",
                "DS. Nguyễn Minh Tuấn",
                catUsage,
                "KhángSinhAnToàn,DượcSĩTưVấn,SứcKhỏeĐờiSống,PharmaFlowHybrid",
                4,
                3420L,
                false,
                SystemConstants.NEWS_STATUS_PUBLISHED,
                LocalDateTime.now().minusDays(8),
                suggested
        );

        // Article 5: Office micronutrients
        createSeedArticle(
                "Bổ sung vi chất tăng cường đề kháng đúng cách cho người làm việc văn phòng",
                "Tìm hiểu nhu cầu Vitamin D3, Kẽm và Magie hàng ngày để cải thiện giấc ngủ, giảm căng thẳng và nâng cao miễn dịch tự nhiên.",
                "<p>Môi trường làm việc kín, ít tiếp xúc ánh nắng mặt trời cùng áp lực công việc cao khiến dân văn phòng dễ thiếu hụt các vi chất thiết yếu.</p>" +
                "<h2>1. Các vi chất thường thiếu hụt ở dân văn phòng</h2>" +
                "<p>Vitamin D3, Vitamin C, Kẽm sinh học và Magie là bốn nhóm vi chất đóng vai trò trực tiếp trong hoạt động miễn dịch và dẫn truyền thần kinh.</p>" +
                "<h2>2. Thời điểm uống vitamin để hấp thu tối ưu</h2>" +
                "<ul><li><strong>Vitamin tan trong dầu (A, D, E, K):</strong> Nên uống ngay sau bữa ăn có chất béo lành mạnh.</li>" +
                "<li><strong>Vitamin C và nhóm B:</strong> Uống vào buổi sáng hoặc trưa để tăng chuyển hóa năng lượng.</li>" +
                "<li><strong>Magie:</strong> Uống vào buổi tối trước khi ngủ 1 giờ giúp thư giãn cơ và cải thiện giấc ngủ sâu.</li></ul>" +
                "<h2>3. Lưu ý tránh tương tác giữa các khoáng chất</h2>" +
                "<p>Không nên uống Canxi cùng lúc với Sắt hoặc Kẽm liều cao vì chúng cạnh tranh hấp thu tại ruột non; nên dùng cách nhau tối thiểu 2 giờ.</p>",
                "https://images.unsplash.com/photo-1550572017-edd951b55104?auto=format&fit=crop&w=900&q=80",
                "Bổ sung đúng thời điểm giúp tăng sinh khả dụng của vitamin và khoáng chất.",
                "Tham khảo ý kiến dược sĩ về liều lượng khuyến nghị hàng ngày (RDA) để tránh tích lũy quá liều các vitamin tan trong dầu.",
                "DS. Đặng Minh Châu",
                catHealth,
                "VitaminKhoángChất,TăngĐềKháng,SứcKhỏeVănPhòng",
                4,
                1975L,
                false,
                SystemConstants.NEWS_STATUS_PUBLISHED,
                LocalDateTime.now().minusDays(10),
                suggested
        );

        // Article 6: Pediatric antipyretic dosage (high views for Most Read)
        createSeedArticle(
                "Cách tính liều thuốc hạ sốt cho trẻ em theo cân nặng chính xác nhất",
                "Hướng dẫn cha mẹ tính liều Paracetamol an toàn theo cân nặng của trẻ và nhận biết các dấu hiệu sốt cần đưa trẻ đi khám ngay.",
                "<p>Sử dụng thuốc hạ sốt cho trẻ em cần căn cứ chính xác theo cân nặng thực tế thay vì chỉ ước lượng theo độ tuổi.</p>" +
                "<h2>1. Công thức chuẩn tính liều Paracetamol cho trẻ</h2>" +
                "<p>Liều khuyến cáo an toàn của Paracetamol là <strong>10–15 mg/kg cân nặng</strong> cho mỗi lần uống, cách nhau mỗi 4–6 giờ khi trẻ sốt từ 38.5°C trở lên và không quá 5 lần trong 24 giờ.</p>" +
                "<h2>2. Những sai lầm thường gặp cần tránh</h2>" +
                "<ul><li>Không phối hợp đồng thời thuốc uống và viên đặt hậu môn chứa cùng hoạt chất Paracetamol.</li>" +
                "<li>Không tự ý dùng Ibuprofen hoặc Aspirin cho trẻ khi chưa loại trừ sốt xuất huyết.</li></ul>",
                "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?auto=format&fit=crop&w=900&q=80",
                "Tính liều hạ sốt theo cân nặng giúp đảm bảo hiệu quả và tránh ngộ độc gan ở trẻ nhỏ.",
                "Đưa trẻ đến cơ sở y tế ngay nếu trẻ dưới 3 tháng tuổi bị sốt, sốt cao trên 39.5°C không đáp ứng thuốc hạ sốt hoặc kèm co giật, lừ đừ.",
                "BS. Lê Hoàng Nam",
                catMedical,
                "ThuốcHạSốt,NhiKhoa,Paracetamol,DượcSĩTưVấn",
                4,
                5180L,
                false,
                SystemConstants.NEWS_STATUS_PUBLISHED,
                LocalDateTime.now().minusDays(12),
                suggested
        );

        // Article 7: Wholesale Promo Event (Published)
        createSeedArticle(
                "Chương trình ưu đãi nhập sỉ Dược phẩm Quý mới dành cho Nhà thuốc đối tác",
                "Chính sách chiết khấu bậc thang hấp dẫn lên đến 15% cùng cam kết giao nhanh đạt chuẩn GDP cho các quầy thuốc và phòng khám.",
                "<p>DShop triển khai gói đồng hành cùng các nhà thuốc GPP trên toàn quốc với ưu đãi chiết khấu trực tiếp trên đơn hàng sỉ và hỗ trợ công nợ linh hoạt.</p>" +
                "<h2>1. Chi tiết các bậc chiết khấu đơn hàng sỉ</h2>" +
                "<p>Áp dụng tự động trên hệ thống đặt hàng trực tuyến cho hơn 500 danh mục thuốc không kê đơn, thực phẩm bảo vệ sức khỏe và vật tư y tế tiêu hao.</p>",
                "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=900&q=80",
                "Ưu đãi chiết khấu đặc quyền dành cho đối tác nhà thuốc GPP trên hệ thống DShop.",
                null,
                "Phòng Marketing DShop",
                catPromo,
                "ƯuĐãiNhậpSỉ,ĐốiTácNhàThuốc,KhuyếnMãiDShop",
                3,
                2450L,
                false,
                SystemConstants.NEWS_STATUS_PUBLISHED,
                LocalDateTime.now().minusDays(14),
                suggested
        );

        // Article 8: Published
        createSeedArticle(
                "Phân biệt thuốc kê đơn (ETC) và thuốc không kê đơn (OTC) tại nhà thuốc",
                "Những quy định pháp lý và nguyên tắc tư vấn an toàn giúp dược sĩ hướng dẫn người bệnh sử dụng thuốc OTC hiệu quả.",
                "<p>Hiểu rõ danh mục thuốc không kê đơn giúp người dân chủ động chăm sóc các triệu chứng thông thường mà vẫn đảm bảo an toàn dược lý.</p>" +
                "<h2>1. Đặc điểm nhận diện thuốc kê đơn và không kê đơn</h2>" +
                "<p>Thuốc kê đơn bắt buộc có ký hiệu Rx trên góc trái nhãn hộp và chỉ được cấp phát khi có đơn thuốc hợp lệ của bác sĩ.</p>",
                "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=900&q=80",
                "Phân loại rõ ràng thuốc ETC và OTC tại quầy thuốc đạt chuẩn GPP.",
                "Luôn đọc kỹ tờ hướng dẫn sử dụng thuốc và hỏi ý kiến dược sĩ về tiền sử dị ứng trước khi dùng thuốc OTC.",
                "DS. Trần Thị Lan",
                catUsage,
                "ThuốcOTC,ThuốcKêĐơn,TưVấnDượcSĩ",
                4,
                1840L,
                false,
                SystemConstants.NEWS_STATUS_PUBLISHED,
                LocalDateTime.now().minusDays(15),
                suggested
        );

        // Article 9: Published
        createSeedArticle(
                "Tủ thuốc gia đình cần chuẩn bị những gì trong mùa mưa bão và giao mùa?",
                "Danh mục các nhóm thuốc hạ sốt, dung dịch bù điện giải Oresol, sát khuẩn vết thương và vật tư y tế thiết yếu cho mọi gia đình.",
                "<p>Chuẩn bị sẵn tủ thuốc gia đình khoa học giúp xử trí kịp thời các tình huống sốt, cảm lạnh hoặc trầy xước nhẹ tại nhà.</p>" +
                "<h2>1. Nhóm thuốc và vật tư y tế cơ bản</h2>" +
                "<p>Bao gồm Paracetamol, gói Oresol pha chuẩn nồng độ, nước muối sinh lý 0.9%, cồn sát khuẩn, bông băng gạc vô trùng và nhiệt kế điện tử.</p>",
                "https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=900&q=80",
                "Kiểm tra hạn sử dụng định kỳ mỗi 3 tháng cho tủ thuốc gia đình.",
                "Đặt tủ thuốc ở vị trí khô ráo, cao ngoài tầm với của trẻ nhỏ và pha Oresol đúng tỷ lệ nước ghi trên bao bì.",
                "DS. Lê Thu Hà",
                catHealth,
                "TủThuốcGiaĐình,ChămSócSứcKhỏe,MùaGiaoMùa",
                5,
                2150L,
                false,
                SystemConstants.NEWS_STATUS_PUBLISHED,
                LocalDateTime.now().minusDays(16),
                suggested
        );

        // Article 10: Published
        createSeedArticle(
                "Lưu ý tương tác thuốc khi kết hợp thực phẩm bảo vệ sức khỏe với thuốc điều trị",
                "Cảnh báo các cặp tương tác bất lợi thường gặp giữa thảo dược, khoáng chất với thuốc tim mạch, chống đông và kháng sinh.",
                "<p>Nhiều bệnh nhân có thói quen dùng đồng thời thực phẩm chức năng với thuốc kê đơn mà không thông báo cho bác sĩ hoặc dược sĩ.</p>" +
                "<h2>1. Cơ chế tương tác dược động học và dược lực học</h2>" +
                "<p>Các ion kim loại hóa trị hai như Canxi, Sắt, Kẽm có thể tạo phức chelat làm giảm hấp thu nhóm kháng sinh Fluoroquinolon và Tetracyclin.</p>",
                "https://images.unsplash.com/photo-1585435557343-3b092031a831?auto=format&fit=crop&w=900&q=80",
                "Khai báo đầy đủ các loại thực phẩm chức năng đang dùng khi khám bệnh.",
                "Uống các chế phẩm bổ sung khoáng chất cách thời điểm uống thuốc kháng sinh hoặc thuốc tuyến giáp ít nhất 2 đến 4 giờ.",
                "BS. Lê Hoàng Nam",
                catMedical,
                "TươngTácThuốc,DượcLâmSàng,ThựcPhẩmChứcNăng",
                6,
                2760L,
                false,
                SystemConstants.NEWS_STATUS_PUBLISHED,
                LocalDateTime.now().minusDays(17),
                suggested
        );

        // Article 11: Published
        createSeedArticle(
                "Giải pháp chuyển đổi số chuỗi cung ứng dược phẩm đạt chuẩn GDP tại Việt Nam",
                "Xu hướng ứng dụng phần mềm quản trị lô hạn, hóa đơn điện tử và vận chuyển lạnh chuyên dụng trong phân phối dược phẩm B2B.",
                "<p>Chuyển đổi số toàn diện giúp doanh nghiệp phân phối dược rút ngắn thời gian xử lý đơn sỉ từ 24 giờ xuống còn 2 giờ tại các đô thị lớn.</p>" +
                "<h2>1. Chuẩn hóa quy trình Thực hành tốt phân phối thuốc (GDP)</h2>" +
                "<p>Đồng bộ dữ liệu tồn kho theo thời gian thực giữa trung tâm phân phối và hệ thống nhà thuốc bán lẻ trên toàn quốc.</p>",
                "https://images.unsplash.com/photo-1563213126-a4273aed2016?auto=format&fit=crop&w=900&q=80",
                "Nền tảng số hóa kết nối trực tiếp kho phân phối GDP tới nhà thuốc.",
                null,
                "DS. Nguyễn Minh Tuấn",
                catWholesale,
                "ChuyểnĐổiSố,PhânPhốiDượcGDP,ChuỗiCungỨng",
                5,
                1620L,
                false,
                SystemConstants.NEWS_STATUS_PUBLISHED,
                LocalDateTime.now().minusDays(18),
                suggested
        );

        // Article 12: Published
        createSeedArticle(
                "Hướng dẫn chăm sóc niêm mạc hô hấp và phòng ngừa viêm họng cấp khi thời tiết hanh khô",
                "Các biện pháp giữ ẩm đường thở, vệ sinh mũi họng đúng cách và lựa chọn viên ngậm sát khuẩn an toàn.",
                "<p>Không khí lạnh và khô làm suy giảm hàng rào chất nhầy bảo vệ niêm mạc mũi họng, tạo điều kiện cho vi sinh vật xâm nhập.</p>" +
                "<h2>1. Chăm sóc và vệ sinh mũi họng hàng ngày</h2>" +
                "<p>Súc họng bằng nước muối sinh lý ấm và uống đủ nước ấm giúp duy trì độ ẩm tự nhiên cho niêm mạc hầu họng.</p>",
                "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&w=900&q=80",
                "Bảo vệ đường hô hấp trên chủ động cho cả trẻ em và người lớn.",
                "Nếu đau họng kèm sốt cao trên 38.5°C kéo dài quá 3 ngày hoặc có giả mạc trắng ở amidan, cần đi khám chuyên khoa Tai Mũi Họng.",
                "BS. Trần Quốc Bảo",
                catHealth,
                "HôHấp,ViêmHọng,SứcKhỏeĐờiSống",
                4,
                1490L,
                false,
                SystemConstants.NEWS_STATUS_PUBLISHED,
                LocalDateTime.now().minusDays(19),
                suggested
        );

        // Article 8: Draft article (for Admin management demo)
        createSeedArticle(
                "Cập nhật quy định mới về kê đơn thuốc điện tử và liên thông dữ liệu Dược Quốc gia",
                "Bản tổng hợp hướng dẫn lộ trình kết nối liên thông đơn thuốc điện tử dành cho nhà thuốc đạt chuẩn GPP.",
                "<p>Nội dung đang được hội đồng chuyên môn dược lý rà soát và cập nhật phụ lục thông tư mới nhất trước khi xuất bản chính thức.</p>",
                "https://images.unsplash.com/photo-1576602976047-174e57a47881?auto=format&fit=crop&w=900&q=80",
                "Liên thông dữ liệu đơn thuốc điện tử tại nhà thuốc GPP.",
                null,
                "DS. Nguyễn Minh",
                catWholesale,
                "ĐơnThuốcĐiệnTử,DượcQuốcGia,GPP",
                5,
                0L,
                false,
                SystemConstants.NEWS_STATUS_DRAFT,
                LocalDateTime.now().minusDays(1),
                suggested
        );

        // Article 9: Hidden article (for Admin management demo)
        createSeedArticle(
                "Tổng hợp các nhóm thuốc điều trị tăng huyết áp phổ biến trong lâm sàng",
                "Tài liệu tham khảo chuyên môn phân loại các nhóm ức chế men chuyển, chẹn thụ thể Angiotensin II và chẹn kênh Canxi.",
                "<p>Tài liệu chuyên khảo dành cho dược sĩ lâm sàng về cơ chế tác dụng và lưu ý tương tác thuốc của các nhóm thuốc hạ áp.</p>",
                "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=900&q=80",
                "Phân nhóm dược lý thuốc điều trị tăng huyết áp.",
                "Thuốc kê đơn chỉ sử dụng theo phác đồ cá thể hóa của bác sĩ chuyên khoa tim mạch.",
                "BS. Phạm Thu Hà",
                catMedical,
                "DượcLâmSàng,ThuốcTimMạch,TăngHuyếtÁp",
                6,
                1205L,
                false,
                SystemConstants.NEWS_STATUS_HIDDEN,
                LocalDateTime.now().minusDays(20),
                suggested
        );
    }

    private NewsCategory getOrCreateNewsCategory(String name, String badgeTheme) {
        String slug = SlugUtils.toSlug(name);
        return newsCategoryRepository.findBySlug(slug).orElseGet(() -> {
            NewsCategory c = new NewsCategory();
            c.setName(name);
            c.setSlug(slug);
            c.setBadgeTheme(badgeTheme);
            c.setStatus(SystemConstants.STATUS_ACTIVE);
            return newsCategoryRepository.save(c);
        });
    }

    private void createSeedArticle(
            String title,
            String summary,
            String content,
            String thumbnailUrl,
            String imageCaption,
            String medicalNote,
            String authorName,
            NewsCategory category,
            String tags,
            int readingMinutes,
            long viewCount,
            boolean isFeatured,
            int status,
            LocalDateTime publishedDate,
            List<Product> suggestedProducts) {
        NewsArticle a = new NewsArticle();
        a.setTitle(title);
        a.setSlug(SlugUtils.toSlug(title));
        a.setSummary(summary);
        a.setContent(content);
        a.setThumbnailUrl(thumbnailUrl);
        a.setImageCaption(imageCaption);
        a.setMedicalNote(medicalNote);
        a.setAuthorName(authorName);
        a.setCategory(category);
        a.setTags(tags);
        a.setReadingMinutes(readingMinutes);
        a.setViewCount(viewCount);
        a.setIsFeatured(isFeatured);
        a.setStatus(status);
        a.setPublishedDate(publishedDate);
        a.setSuggestedProducts(new ArrayList<>(suggestedProducts));
        newsArticleRepository.save(a);
    }
}
