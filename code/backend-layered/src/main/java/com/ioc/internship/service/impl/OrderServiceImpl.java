package com.ioc.internship.service.impl;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.dto.AdminOrderOverviewDTO;
import com.ioc.internship.dto.CheckoutRequest;
import com.ioc.internship.dto.OrderDetailDto;
import com.ioc.internship.dto.OrderDto;
import com.ioc.internship.entity.*;
import com.ioc.internship.repository.*;
import com.ioc.internship.service.OrderService;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderServiceImpl implements OrderService {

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

        // Lọc các sản phẩm được tích chọn thanh toán nếu có truyền cartItemIds
        if (request.getCartItemIds() != null && !request.getCartItemIds().isEmpty()) {
            cartItems = cartItems.stream()
                    .filter(item -> request.getCartItemIds().contains(item.getIdCartItem()))
                    .collect(Collectors.toList());
        }

        if (cartItems.isEmpty()) {
            throw new RuntimeException(TextBundle.getText("err.checkout.select.required"));
        }

        // 1. Lưu địa chỉ giao hàng
        Address address = new Address();
        address.setUser(user);
        address.setFullName(request.getFullName());
        address.setPhone(request.getPhone());
        address.setEmail(request.getEmail());
        address.setAddress(request.getAddress());
        address.setIsDefault(true);
        address = addressRepository.save(address);

        // 2. Tính toán tổng tiền
        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal totalDiscount = BigDecimal.ZERO;
        BigDecimal totalPrice = BigDecimal.ZERO;

        List<OrderDetail> detailsToSave = new ArrayList<>();

        for (CartItem item : cartItems) {
            Product product = item.getProduct();
            
            if (product.getQuantity() != null) {
                if (product.getQuantity() < item.getQuantity()) {
                    throw new RuntimeException(java.text.MessageFormat.format(TextBundle.getText("err.product.out.of.stock"), product.getName()));
                }
                product.setQuantity(product.getQuantity() - item.getQuantity());
                productRepository.save(product);
            }

            BigDecimal originalPrice = product.getPrice();
            BigDecimal actualPrice = originalPrice;

            // Tính giá sỉ theo số lượng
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

            // Áp dụng khuyến mãi
            BigDecimal promoValue = product.getActivePromotionValue();
            if (promoValue != null && promoValue.compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal multiplier = BigDecimal.valueOf(100).subtract(promoValue);
                actualPrice = actualPrice.multiply(multiplier).divide(BigDecimal.valueOf(100), 2, java.math.RoundingMode.HALF_UP);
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

        // 3. Tạo Order
        Order order = new Order();
        order.setUser(user);
        order.setAddress(address);
        order.setOrderType(request.getOrderType() != null ? request.getOrderType() : "COD");
        order.setSubtotal(subtotal);
        order.setDiscountPrice(totalDiscount);
        order.setTotalPrice(totalPrice);
        order.setStatus(1); // 1: Pending (Chờ xác nhận)
        order.setStatusDate(LocalDateTime.now());
        order.setNote(request.getNote());
        order = orderRepository.save(order);

        // 4. Lưu chi tiết đơn hàng
        for (OrderDetail d : detailsToSave) {
            d.setOrder(order);
            orderDetailRepository.save(d);
        }

        order.setOrderDetails(detailsToSave);

        // 5. Xóa các sản phẩm đã thanh toán khỏi giỏ hàng
        cartItemRepository.deleteAll(cartItems);
        cart.getCartItems().removeAll(cartItems);

        // 6. Gửi email xác nhận đơn hàng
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
                .sorted((o1, o2) -> o2.getIdOrder().compareTo(o1.getIdOrder())) // Sắp xếp đơn hàng mới nhất lên đầu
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

        if (order.getStatus() != 1) {
            throw new RuntimeException(TextBundle.getText("err.order.cancel.only.pending"));
        }

        order.setStatus(5); // 5: Cancelled (Đã hủy)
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

    private void sendOrderConfirmationEmail(Order order, String recipientEmail) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setTo(recipientEmail);
            String orderCode = "PF-" + String.format("%05d", order.getIdOrder());
            helper.setSubject("[DSHOP] Xác nhận đơn hàng thành công " + orderCode);

            String htmlContent = buildOrderEmailHtml(order, orderCode);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            System.out.println(TextBundle.getText("log.order.email.success") + recipientEmail);
        } catch (Exception e) {
            System.err.println(TextBundle.getText("log.order.email.error") + e.getMessage());
        }
    }

    private String buildOrderEmailHtml(Order order, String orderCode) {
        StringBuilder itemsHtml = new StringBuilder();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
        String formattedDate = order.getCreateDate() != null ? order.getCreateDate().format(formatter) : LocalDateTime.now().format(formatter);

        for (OrderDetail detail : order.getOrderDetails()) {
            itemsHtml.append("<tr>")
                    .append("<td style='padding: 10px; border-bottom: 1px solid #eeeeee;'>").append(detail.getProductName()).append("</td>")
                    .append("<td style='padding: 10px; border-bottom: 1px solid #eeeeee; text-align: center;'>").append(detail.getQuantity()).append("</td>")
                    .append("<td style='padding: 10px; border-bottom: 1px solid #eeeeee; text-align: right;'>").append(String.format("%,.0f đ", detail.getUnitPrice().doubleValue())).append("</td>")
                    .append("<td style='padding: 10px; border-bottom: 1px solid #eeeeee; text-align: right; font-weight: bold;'>").append(String.format("%,.0f đ", detail.getLineTotal().doubleValue())).append("</td>")
                    .append("</tr>");
        }

        return "<div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #dddddd; border-radius: 8px; color: #333333;'>"
                + "<div style='text-align: center; border-bottom: 2px solid #004fb8; padding-bottom: 15px; margin-bottom: 20px;'>"
                + "  <h1 style='color: #004fb8; margin: 0; font-size: 24px;'>CẢM ƠN BẠN ĐÃ ĐẶT HÀNG!</h1>"
                + "  <p style='margin: 5px 0 0; color: #666666;'>Đơn hàng của bạn đã được ghi nhận thành công</p>"
                + "</div>"
                + "<div style='margin-bottom: 20px;'>"
                + "  <p><strong>Mã đơn hàng:</strong> " + orderCode + "</p>"
                + "  <p><strong>Ngày đặt hàng:</strong> " + formattedDate + "</p>"
                + "  <p><strong>Trạng thái:</strong> Chờ xác nhận (COD)</p>"
                + "</div>"
                + "<div style='background-color: #f8f9ff; padding: 15px; border-radius: 6px; margin-bottom: 20px; border: 1px solid #e5eeff;'>"
                + "  <h3 style='color: #004fb8; margin-top: 0; margin-bottom: 10px;'>Thông tin giao hàng:</h3>"
                + "  <p style='margin: 5px 0;'><strong>Người nhận:</strong> " + order.getAddress().getFullName() + "</p>"
                + "  <p style='margin: 5px 0;'><strong>Số điện thoại:</strong> " + order.getAddress().getPhone() + "</p>"
                + "  <p style='margin: 5px 0;'><strong>Địa chỉ:</strong> " + order.getAddress().getAddress() + "</p>"
                + "  <p style='margin: 5px 0;'><strong>Email:</strong> " + order.getAddress().getEmail() + "</p>"
                + "</div>"
                + "<table style='width: 100%; border-collapse: collapse; margin-bottom: 20px;'>"
                + "  <thead>"
                + "    <tr style='background-color: #004fb8; color: #ffffff;'>"
                + "      <th style='padding: 10px; text-align: left;'>Sản phẩm</th>"
                + "      <th style='padding: 10px; text-align: center; width: 80px;'>SL</th>"
                + "      <th style='padding: 10px; text-align: right; width: 100px;'>Đơn giá</th>"
                + "      <th style='padding: 10px; text-align: right; width: 120px;'>Thành tiền</th>"
                + "    </tr>"
                + "  </thead>"
                + "  <tbody>"
                + itemsHtml.toString()
                + "  </tbody>"
                + "</table>"
                + "<div style='border-top: 2px solid #dddddd; padding-top: 15px; text-align: right; line-height: 1.8;'>"
                + "  <p style='margin: 5px 0;'>Tạm tính: <span style='font-weight: bold;'>" + String.format("%,.0f đ", order.getSubtotal().doubleValue()) + "</span></p>"
                + "  <p style='margin: 5px 0; color: #2d7d00;'>Giảm giá: <span style='font-weight: bold;'>-" + String.format("%,.0f đ", order.getDiscountPrice().doubleValue()) + "</span></p>"
                + "  <p style='margin: 5px 0;'>Phí vận chuyển: <span style='color: #2d7d00; font-weight: bold;'>Miễn phí</span></p>"
                + "  <h3 style='margin: 10px 0 0; color: #004fb8;'>Tổng thanh toán: " + String.format("%,.0f đ", order.getTotalPrice().doubleValue()) + "</h3>"
                + "</div>"
                + "<div style='text-align: center; border-top: 1px solid #eeeeee; padding-top: 20px; margin-top: 25px; color: #999999; font-size: 12px;'>"
                + "  <p>Mọi thắc mắc vui lòng liên hệ hotline: 1800-2222 hoặc email support@dshop.vn</p>"
                + "  <p>© 2026 DSHOP. Tất cả các quyền được bảo lưu.</p>"
                + "</div>"
                + "</div>";
    }

    private OrderDto mapToDto(Order order) {
        OrderDto dto = new OrderDto();
        dto.setIdOrder(order.getIdOrder());
        dto.setOrderCode("PF-" + String.format("%05d", order.getIdOrder()));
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
    public com.ioc.internship.dto.AdminOrderOverviewDTO getAdminOverviewStats() {
        long totalOrders = orderRepository.count();
        long processingOrders = orderRepository.countByStatus(1) + orderRepository.countByStatus(2);
        
        BigDecimal totalRevenue = orderRepository.sumTotalPriceByStatus(4); // Completed
        if (totalRevenue == null) totalRevenue = BigDecimal.ZERO;
        
        Long totalProductsSold = orderRepository.sumProductsSoldByStatus(4);
        if (totalProductsSold == null) totalProductsSold = 0L;
        
        AdminOrderOverviewDTO dto = new AdminOrderOverviewDTO();
        dto.setTotalOrders(totalOrders);
        dto.setProcessingOrders(processingOrders);
        dto.setTotalRevenue(totalRevenue);
        dto.setTotalProductsSold(totalProductsSold);
        
        dto.setPendingCount(orderRepository.countByStatus(1));
        dto.setConfirmedCount(orderRepository.countByStatus(2));
        dto.setShippingCount(orderRepository.countByStatus(3));
        dto.setCompletedCount(orderRepository.countByStatus(4));
        dto.setCancelledCount(orderRepository.countByStatus(5));
        
        return dto;
    }

    @Override
    @Transactional(readOnly = true)
    public org.springframework.data.domain.Page<OrderDto> getAdminOrders(int page, int pageSize, Integer status, String keyword, String startDateStr, String endDateStr) {
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page - 1, pageSize);
        
        LocalDateTime startDate = null;
        LocalDateTime endDate = null;
        if (startDateStr != null && !startDateStr.isEmpty()) {
            startDate = java.time.LocalDate.parse(startDateStr, DateTimeFormatter.ISO_DATE).atStartOfDay();
        }
        if (endDateStr != null && !endDateStr.isEmpty()) {
            endDate = java.time.LocalDate.parse(endDateStr, DateTimeFormatter.ISO_DATE).atTime(23, 59, 59);
        }
        if (keyword != null && keyword.trim().isEmpty()) {
            keyword = null;
        }
        
        org.springframework.data.domain.Page<Order> orders = orderRepository.findForAdmin(status, keyword, startDate, endDate, pageable);
        return orders.map(this::mapToDto);
    }

    @Override
    @Transactional
    public OrderDto updateOrderStatus(Long orderId, Integer newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.order.not.found")));
                
        int currentStatus = order.getStatus();
        
        // 1: Pending, 2: Processing, 3: Shipping, 4: Completed, 5: Cancelled
        if (currentStatus == 5) {
            throw new RuntimeException(TextBundle.getText("err.order.status.update.cancelled"));
        }
        if (currentStatus == 4) {
            throw new RuntimeException(TextBundle.getText("err.order.status.update.completed"));
        }
        
        // Ensure sequential progression (1 -> 2 -> 3 -> 4)
        if (newStatus != currentStatus + 1) {
            throw new RuntimeException(java.text.MessageFormat.format(TextBundle.getText("err.order.status.update.sequence"), currentStatus, newStatus));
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

        if (order.getStatus() != 1) {
            throw new RuntimeException(TextBundle.getText("err.order.cancel.only.pending"));
        }

        order.setStatus(5); // 5: Cancelled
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
