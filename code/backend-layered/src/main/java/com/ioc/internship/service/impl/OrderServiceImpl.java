package com.ioc.internship.service.impl;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.common.utils.ResourceTextLoader;
import com.ioc.internship.dto.AdminOrderOverviewDTO;
import com.ioc.internship.dto.CheckoutRequest;
import com.ioc.internship.dto.OrderDetailDto;
import com.ioc.internship.dto.OrderDto;
import com.ioc.internship.entity.*;
import com.ioc.internship.repository.*;
import com.ioc.internship.service.OrderService;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class OrderServiceImpl implements OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderServiceImpl.class);
    private static final BigDecimal ONE_HUNDRED = BigDecimal.valueOf(100);

    @Value("${app.order.code-prefix:" + SystemConstants.DEFAULT_ORDER_CODE_PREFIX + "}")
    private String orderCodePrefix;

    @Value("${app.order.email-template-path:templates/order-confirmation-email.html}")
    private String orderEmailTemplatePath;

    @Value("${app.brand.name:DSHOP}")
    private String brandName;

    @Value("${app.brand.copyright-year:2026}")
    private String copyrightYear;

    @Value("${app.support.hotline:1800-2222}")
    private String supportHotline;

    @Value("${app.support.email:support@dshop.vn}")
    private String supportEmail;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderDetailRepository orderDetailRepository;

    @Autowired
    private AddressRepository addressRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private JavaMailSender mailSender;

    @Override
    @Transactional
    public OrderDto checkout(String username, CheckoutRequest request) {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.user.not.found")));

        Cart cart = cartRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.cart.not.found")));

        List<CartItem> cartItems = cart.getCartItems();
        if (cartItems == null || cartItems.isEmpty()) {
            throw new RuntimeException(TextBundle.getText("err.cart.empty"));
        }

        if (request.getCartItemIds() != null && !request.getCartItemIds().isEmpty()) {
            cartItems = cartItems.stream()
                    .filter(item -> request.getCartItemIds().contains(item.getIdCartItem()))
                    .collect(Collectors.toList());
        }

        if (cartItems.isEmpty()) {
            throw new RuntimeException(TextBundle.getText("err.checkout.select.required"));
        }

        Address address = new Address();
        address.setUser(user);
        address.setFullName(request.getFullName());
        address.setPhone(request.getPhone());
        address.setEmail(request.getEmail());
        address.setAddress(request.getAddress());
        address.setIsDefault(true);
        address = addressRepository.save(address);

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal totalDiscount = BigDecimal.ZERO;
        BigDecimal totalPrice = BigDecimal.ZERO;

        List<OrderDetail> detailsToSave = new ArrayList<>();

        for (CartItem item : cartItems) {
            Product product = item.getProduct();

            if (product.getQuantity() != null) {
                if (product.getQuantity() < item.getQuantity()) {
                    throw new RuntimeException(TextBundle.format("err.product.out.of.stock", product.getName()));
                }
                product.setQuantity(product.getQuantity() - item.getQuantity());
                productRepository.save(product);
            }

            BigDecimal originalPrice = product.getPrice();
            BigDecimal actualPrice = originalPrice;

            if (product.getPriceLists() != null && !product.getPriceLists().isEmpty()) {
                for (PriceList pl : product.getPriceLists()) {
                    int min = pl.getMinQuantity() != null ? pl.getMinQuantity() : 0;
                    int max = pl.getMaxQuantity() != null ? pl.getMaxQuantity() : Integer.MAX_VALUE;
                    if (item.getQuantity() >= min && item.getQuantity() <= max) {
                        actualPrice = pl.getSellingPrice();
                        break;
                    }
                }
            }

            BigDecimal promoValue = product.getActivePromotionValue();
            if (promoValue != null && promoValue.compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal multiplier = ONE_HUNDRED.subtract(promoValue);
                actualPrice = actualPrice.multiply(multiplier).divide(ONE_HUNDRED, 2, RoundingMode.HALF_UP);
            }

            BigDecimal itemSubtotal = originalPrice.multiply(BigDecimal.valueOf(item.getQuantity()));
            BigDecimal itemTotal = actualPrice.multiply(BigDecimal.valueOf(item.getQuantity()));
            BigDecimal itemDiscount = itemSubtotal.subtract(itemTotal);

            subtotal = subtotal.add(itemSubtotal);
            totalDiscount = totalDiscount.add(itemDiscount);
            totalPrice = totalPrice.add(itemTotal);

            OrderDetail detail = new OrderDetail();
            detail.setProduct(product);
            detail.setProductName(product.getName());
            detail.setQuantity(item.getQuantity());
            detail.setUnitPrice(actualPrice);
            detail.setLineTotal(itemTotal);
            detailsToSave.add(detail);
        }

        Order order = new Order();
        order.setUser(user);
        order.setAddress(address);
        order.setOrderType(request.getOrderType() != null ? request.getOrderType() : SystemConstants.ORDER_TYPE_COD);
        order.setSubtotal(subtotal);
        order.setDiscountPrice(totalDiscount);
        order.setTotalPrice(totalPrice);
        order.setStatus(SystemConstants.ORDER_STATUS_PENDING);
        order.setStatusDate(LocalDateTime.now());
        order.setNote(request.getNote());
        order = orderRepository.save(order);

        for (OrderDetail d : detailsToSave) {
            d.setOrder(order);
            orderDetailRepository.save(d);
        }

        order.setOrderDetails(detailsToSave);

        cartItemRepository.deleteAll(cartItems);
        cart.getCartItems().removeAll(cartItems);

        sendOrderConfirmationEmail(order, request.getEmail());

        return mapToDto(order);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderDto> getOrdersByUser(String username) {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.user.not.found")));

        List<Order> orders = orderRepository.findByUser_Id(user.getId());
        return orders.stream()
                .map(this::mapToDto)
                .sorted((o1, o2) -> o2.getIdOrder().compareTo(o1.getIdOrder()))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public OrderDto cancelOrder(String username, Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.order.not.found")));

        if (!order.getUser().getEmail().equals(username)) {
            throw new RuntimeException(TextBundle.getText("err.order.cancel.unauthorized"));
        }

        if (order.getStatus() != SystemConstants.ORDER_STATUS_PENDING) {
            throw new RuntimeException(TextBundle.getText("err.order.cancel.only.pending"));
        }

        return applyCancellationAndRestoreStock(order);
    }

    private void sendOrderConfirmationEmail(Order order, String recipientEmail) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, SystemConstants.UTF_8);

            helper.setTo(recipientEmail);
            String orderCode = formatOrderCode(order.getIdOrder());
            helper.setSubject(TextBundle.format("email.subject.order.confirm", brandName, orderCode));

            String htmlContent = buildOrderEmailHtml(order, orderCode);
            helper.setText(htmlContent, true);

            mailSender.send(message);
            log.info("{}{}", TextBundle.getText("log.order.email.success"), recipientEmail);
        } catch (Exception e) {
            log.error("{}{}", TextBundle.getText("log.order.email.error"), e.getMessage());
        }
    }

    private String buildOrderEmailHtml(Order order, String orderCode) {
        StringBuilder itemsHtml = new StringBuilder();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern(SystemConstants.DISPLAY_DATE_TIME_FORMAT);
        String formattedDate = order.getCreateDate() != null
                ? order.getCreateDate().format(formatter)
                : LocalDateTime.now().format(formatter);
        String currencyFmt = TextBundle.getText("format.currency.vnd");

        for (OrderDetail detail : order.getOrderDetails()) {
            itemsHtml.append("<tr>")
                    .append("<td style='padding: 10px; border-bottom: 1px solid #eeeeee;'>").append(detail.getProductName()).append("</td>")
                    .append("<td style='padding: 10px; border-bottom: 1px solid #eeeeee; text-align: center;'>").append(detail.getQuantity()).append("</td>")
                    .append("<td style='padding: 10px; border-bottom: 1px solid #eeeeee; text-align: right;'>")
                    .append(String.format(currencyFmt, detail.getUnitPrice().doubleValue())).append("</td>")
                    .append("<td style='padding: 10px; border-bottom: 1px solid #eeeeee; text-align: right; font-weight: bold;'>")
                    .append(String.format(currencyFmt, detail.getLineTotal().doubleValue())).append("</td>")
                    .append("</tr>");
        }

        String paymentType = order.getOrderType() != null ? order.getOrderType() : SystemConstants.ORDER_TYPE_COD;
        Map<String, String> vars = new LinkedHashMap<>();
        vars.put("EMAIL_HEADER_TITLE", TextBundle.getText("email.order.header.title"));
        vars.put("EMAIL_HEADER_SUBTITLE", TextBundle.getText("email.order.header.subtitle"));
        vars.put("LABEL_ORDER_CODE", TextBundle.getText("email.order.label.code"));
        vars.put("ORDER_CODE", orderCode);
        vars.put("LABEL_ORDER_DATE", TextBundle.getText("email.order.label.date"));
        vars.put("ORDER_DATE", formattedDate);
        vars.put("LABEL_ORDER_STATUS", TextBundle.getText("email.order.label.status"));
        vars.put("ORDER_STATUS_TEXT", TextBundle.format("email.order.status.pending.type", paymentType));
        vars.put("LABEL_SHIPPING_INFO", TextBundle.getText("email.order.label.shipping.info"));
        vars.put("LABEL_RECEIVER", TextBundle.getText("email.order.label.receiver"));
        vars.put("RECEIVER_NAME", order.getAddress().getFullName());
        vars.put("LABEL_PHONE", TextBundle.getText("email.order.label.phone"));
        vars.put("RECEIVER_PHONE", order.getAddress().getPhone());
        vars.put("LABEL_ADDRESS", TextBundle.getText("email.order.label.address"));
        vars.put("RECEIVER_ADDRESS", order.getAddress().getAddress());
        vars.put("LABEL_EMAIL", TextBundle.getText("email.order.label.email"));
        vars.put("RECEIVER_EMAIL", order.getAddress().getEmail());
        vars.put("LABEL_COL_PRODUCT", TextBundle.getText("email.order.col.product"));
        vars.put("LABEL_COL_QTY", TextBundle.getText("email.order.col.qty"));
        vars.put("LABEL_COL_UNIT_PRICE", TextBundle.getText("email.order.col.unit.price"));
        vars.put("LABEL_COL_LINE_TOTAL", TextBundle.getText("email.order.col.line.total"));
        vars.put("ITEMS_ROWS", itemsHtml.toString());
        vars.put("LABEL_SUBTOTAL", TextBundle.getText("email.order.label.subtotal"));
        vars.put("SUBTOTAL", String.format(currencyFmt, order.getSubtotal().doubleValue()));
        vars.put("LABEL_DISCOUNT", TextBundle.getText("email.order.label.discount"));
        vars.put("DISCOUNT", String.format(currencyFmt, order.getDiscountPrice().doubleValue()));
        vars.put("LABEL_SHIPPING_FEE", TextBundle.getText("email.order.label.shipping.fee"));
        vars.put("LABEL_FREE_SHIPPING", TextBundle.getText("email.order.label.free.shipping"));
        vars.put("LABEL_TOTAL_PAYMENT", TextBundle.getText("email.order.label.total.payment"));
        vars.put("TOTAL_PRICE", String.format(currencyFmt, order.getTotalPrice().doubleValue()));
        vars.put("SUPPORT_CONTACT_LINE", TextBundle.format("email.order.support.contact", supportHotline, supportEmail));
        vars.put("COPYRIGHT_LINE", TextBundle.format("email.order.copyright", copyrightYear, brandName));

        return ResourceTextLoader.renderTemplate(orderEmailTemplatePath, vars);
    }

    private String formatOrderCode(Long idOrder) {
        return orderCodePrefix + String.format(SystemConstants.CODE_FIVE_DIGIT_FORMAT, idOrder);
    }

    private OrderDto mapToDto(Order order) {
        OrderDto dto = new OrderDto();
        dto.setIdOrder(order.getIdOrder());
        dto.setOrderCode(formatOrderCode(order.getIdOrder()));
        dto.setOrderType(order.getOrderType());
        dto.setSubtotal(order.getSubtotal());
        dto.setDiscountPrice(order.getDiscountPrice());
        dto.setTotalPrice(order.getTotalPrice());
        dto.setStatus(order.getStatus());
        dto.setStatusDate(order.getStatusDate());
        dto.setNote(order.getNote());
        dto.setCreateDate(order.getCreateDate() != null ? order.getCreateDate() : LocalDateTime.now());

        if (order.getAddress() != null) {
            dto.setShippingAddress(order.getAddress().getAddress());
            dto.setReceiverName(order.getAddress().getFullName());
            dto.setReceiverPhone(order.getAddress().getPhone());
            dto.setReceiverEmail(order.getAddress().getEmail());
        }

        List<OrderDetailDto> detailDtos = new ArrayList<>();
        if (order.getOrderDetails() != null) {
            for (OrderDetail detail : order.getOrderDetails()) {
                OrderDetailDto detDto = new OrderDetailDto();
                detDto.setIdOrderDetail(detail.getIdOrderDetail());
                detDto.setProductId(detail.getProduct().getIdProduct());
                detDto.setProductName(detail.getProductName());
                detDto.setProductSku(detail.getProduct().getSku());
                detDto.setQuantity(detail.getQuantity());
                detDto.setUnitPrice(detail.getUnitPrice());
                detDto.setLineTotal(detail.getLineTotal());

                String imgUrl = "";
                if (detail.getProduct().getImages() != null && !detail.getProduct().getImages().isEmpty()) {
                    imgUrl = detail.getProduct().getImages().get(0).getUrlImage();
                }
                detDto.setProductImage(imgUrl);

                detailDtos.add(detDto);
            }
        }
        dto.setDetails(detailDtos);
        return dto;
    }

    @Override
    @Transactional(readOnly = true)
    public AdminOrderOverviewDTO getAdminOverviewStats() {
        long totalOrders = orderRepository.count();
        long pendingCount = orderRepository.countByStatus(SystemConstants.ORDER_STATUS_PENDING);
        long confirmedCount = orderRepository.countByStatus(SystemConstants.ORDER_STATUS_PROCESSING);
        long processingOrders = pendingCount + confirmedCount;

        BigDecimal totalRevenue = orderRepository.sumTotalPriceByStatus(SystemConstants.ORDER_STATUS_COMPLETED);
        if (totalRevenue == null) {
            totalRevenue = BigDecimal.ZERO;
        }

        Long totalProductsSold = orderRepository.sumProductsSoldByStatus(SystemConstants.ORDER_STATUS_COMPLETED);
        if (totalProductsSold == null) {
            totalProductsSold = 0L;
        }

        AdminOrderOverviewDTO dto = new AdminOrderOverviewDTO();
        dto.setTotalOrders(totalOrders);
        dto.setProcessingOrders(processingOrders);
        dto.setTotalRevenue(totalRevenue);
        dto.setTotalProductsSold(totalProductsSold);

        dto.setPendingCount(pendingCount);
        dto.setConfirmedCount(confirmedCount);
        dto.setShippingCount(orderRepository.countByStatus(SystemConstants.ORDER_STATUS_SHIPPING));
        dto.setCompletedCount(orderRepository.countByStatus(SystemConstants.ORDER_STATUS_COMPLETED));
        dto.setCancelledCount(orderRepository.countByStatus(SystemConstants.ORDER_STATUS_CANCELLED));

        return dto;
    }

    @Override
    @Transactional(readOnly = true)
    public Page<OrderDto> getAdminOrders(
            int page,
            int pageSize,
            Integer status,
            String keyword,
            String startDateStr,
            String endDateStr) {
        Pageable pageable = PageRequest.of(Math.max(0, page - 1), pageSize);

        LocalDateTime startDate = null;
        LocalDateTime endDate = null;
        if (startDateStr != null && !startDateStr.isEmpty()) {
            startDate = LocalDate.parse(startDateStr, DateTimeFormatter.ISO_DATE).atStartOfDay();
        }
        if (endDateStr != null && !endDateStr.isEmpty()) {
            endDate = LocalDate.parse(endDateStr, DateTimeFormatter.ISO_DATE).atTime(LocalTime.MAX.withNano(0));
        }
        if (keyword != null && keyword.trim().isEmpty()) {
            keyword = null;
        }

        Page<Order> orders = orderRepository.findForAdmin(status, keyword, startDate, endDate, pageable);
        return orders.map(this::mapToDto);
    }

    @Override
    @Transactional
    public OrderDto updateOrderStatus(Long orderId, Integer newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.order.not.found")));

        int currentStatus = order.getStatus();

        if (currentStatus == SystemConstants.ORDER_STATUS_CANCELLED) {
            throw new RuntimeException(TextBundle.getText("err.order.status.update.cancelled"));
        }
        if (currentStatus == SystemConstants.ORDER_STATUS_COMPLETED) {
            throw new RuntimeException(TextBundle.getText("err.order.status.update.completed"));
        }

        if (newStatus != currentStatus + 1) {
            throw new RuntimeException(TextBundle.format("err.order.status.update.sequence", currentStatus, newStatus));
        }

        order.setStatus(newStatus);
        order.setStatusDate(LocalDateTime.now());
        order = orderRepository.save(order);

        return mapToDto(order);
    }

    @Override
    @Transactional
    public OrderDto adminCancelOrder(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.order.not.found")));

        if (order.getStatus() != SystemConstants.ORDER_STATUS_PENDING) {
            throw new RuntimeException(TextBundle.getText("err.order.cancel.only.pending"));
        }

        return applyCancellationAndRestoreStock(order);
    }

    private OrderDto applyCancellationAndRestoreStock(Order order) {
        order.setStatus(SystemConstants.ORDER_STATUS_CANCELLED);
        order.setStatusDate(LocalDateTime.now());
        order = orderRepository.save(order);

        if (order.getOrderDetails() != null) {
            for (OrderDetail detail : order.getOrderDetails()) {
                Product product = detail.getProduct();
                if (product != null && product.getQuantity() != null) {
                    product.setQuantity(product.getQuantity() + detail.getQuantity());
                    productRepository.save(product);
                }
            }
        }

        return mapToDto(order);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderDto getOrderById(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.order.not.found")));
        return mapToDto(order);
    }
}
