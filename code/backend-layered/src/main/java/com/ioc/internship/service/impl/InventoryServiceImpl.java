package com.ioc.internship.service.impl;

import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.dto.inventory.*;
import com.ioc.internship.entity.*;
import com.ioc.internship.repository.*;
import com.ioc.internship.service.InventoryService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Optional;

@Service
public class InventoryServiceImpl implements InventoryService {

    private final ProductRepository productRepository;
    private final InventoryReceiptRepository receiptRepository;
    private final InventoryReceiptDetailRepository receiptDetailRepository;
    private final OrderDetailRepository orderDetailRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    public InventoryServiceImpl(ProductRepository productRepository,
                                InventoryReceiptRepository receiptRepository,
                                InventoryReceiptDetailRepository receiptDetailRepository,
                                OrderDetailRepository orderDetailRepository,
                                UserRepository userRepository,
                                OrderRepository orderRepository) {
        this.productRepository = productRepository;
        this.receiptRepository = receiptRepository;
        this.receiptDetailRepository = receiptDetailRepository;
        this.orderDetailRepository = orderDetailRepository;
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
    }

    @Override
    public InventoryOverviewDTO getOverviewStats() {
        Long totalUnique = productRepository.count();
        Long totalUnits = productRepository.sumTotalStockUnits();
        Long lowStock = productRepository.countLowStockProducts();
        Long outOfStock = productRepository.countOutOfStockProducts();

        return new InventoryOverviewDTO(
                totalUnique,
                totalUnits != null ? totalUnits : 0L,
                lowStock,
                outOfStock
        );
    }

    @Override
    public Page<InventoryProductDTO> getProducts(Integer page, Integer pageSize, String keyword, String sortBy) {
        Pageable pageable = PageRequest.of(page > 0 ? page - 1 : 0, pageSize > 0 ? pageSize : 10);
        String keywordPattern = (keyword != null && !keyword.trim().isEmpty()) ? "%" + keyword.trim().toLowerCase() + "%" : null;

        Page<Product> products = productRepository.searchInventoryProducts(keywordPattern, pageable);

        return products.map(p -> {
            InventoryProductDTO dto = new InventoryProductDTO();
            dto.setProductId(p.getIdProduct());
            dto.setName(p.getName());
            dto.setSku(p.getSku());
            dto.setStockQuantity(p.getQuantity() != null ? p.getQuantity() : 0);
            dto.setSoldQuantity(orderDetailRepository.sumQuantitySoldByProductId(p.getIdProduct()));
            dto.setLastUpdated(p.getUpdateDate() != null ? p.getUpdateDate() : p.getCreateDate());
            return dto;
        });
    }

    @Override
    @Transactional
    public void addStock(ImportStockRequestDTO request, Long userId) {
        Optional<Product> optionalProduct = productRepository.findById(request.getProductId());
        if (optionalProduct.isEmpty()) {
            throw new RuntimeException("Product not found");
        }

        Product product = optionalProduct.get();

        // Cập nhật tồn kho
        int currentQuantity = product.getQuantity() != null ? product.getQuantity() : 0;
        product.setQuantity(currentQuantity + request.getQuantity());
        productRepository.save(product);

        // Tạo phiếu nhập
        InventoryReceipt receipt = new InventoryReceipt();
        if (userId != null) {
            userRepository.findById(userId).ifPresent(receipt::setUser);
        }
        receipt.setNote(request.getNote());
        BigDecimal totalValue;
        if (request.getQuantity() < 0) {
            totalValue = request.getImportPrice().abs().multiply(BigDecimal.valueOf(request.getQuantity()));
        } else {
            totalValue = request.getImportPrice().multiply(BigDecimal.valueOf(request.getQuantity()));
        }
        receipt.setTotalValue(totalValue);
        receipt = receiptRepository.save(receipt);

        // Tạo chi tiết phiếu nhập
        InventoryReceiptDetail detail = new InventoryReceiptDetail();
        detail.setInventoryReceipt(receipt);
        detail.setProduct(product);
        detail.setQuantity(request.getQuantity());
        detail.setPrice(request.getImportPrice());
        detail.setTotalValue(totalValue);
        receiptDetailRepository.save(detail);
    }

    @Override
    @Transactional
    public void addStockBulk(BulkImportRequestDTO request, Long userId) {
        InventoryReceipt receipt = new InventoryReceipt();
        if (userId != null) {
            userRepository.findById(userId).ifPresent(receipt::setUser);
        }
        receipt.setNote(request.getNote());
        
        BigDecimal totalReceiptValue = BigDecimal.ZERO;
        receipt = receiptRepository.save(receipt); // Lưu trước để có ID

        for (BulkImportItemDTO item : request.getItems()) {
            Optional<Product> optionalProduct = productRepository.findById(item.getProductId());
            if (optionalProduct.isEmpty()) {
                throw new RuntimeException("Product not found with ID: " + item.getProductId());
            }
            Product product = optionalProduct.get();

            // Cập nhật số lượng tồn kho
            int currentQuantity = product.getQuantity() != null ? product.getQuantity() : 0;
            product.setQuantity(currentQuantity + item.getQuantity());
            
            // Cập nhật giá bán mới nếu có và hợp lệ
            if (item.getSellingPrice() != null && item.getSellingPrice().compareTo(BigDecimal.ZERO) > 0) {
                product.setPrice(item.getSellingPrice());
            }
            productRepository.save(product);

            // Tạo chi tiết phiếu nhập
            BigDecimal totalItemValue;
            if (item.getQuantity() < 0) {
                totalItemValue = item.getImportPrice().abs().multiply(BigDecimal.valueOf(item.getQuantity()));
            } else {
                totalItemValue = item.getImportPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            }
            totalReceiptValue = totalReceiptValue.add(totalItemValue);

            InventoryReceiptDetail detail = new InventoryReceiptDetail();
            detail.setInventoryReceipt(receipt);
            detail.setProduct(product);
            detail.setQuantity(item.getQuantity());
            detail.setPrice(item.getImportPrice());
            detail.setTotalValue(totalItemValue);
            detail.setNote(item.getNote());
            receiptDetailRepository.save(detail);
        }

        // Cập nhật tổng tiền phiếu nhập
        receipt.setTotalValue(totalReceiptValue);
        receiptRepository.save(receipt);
    }

    @Override
    public InventoryReceiptDetailsDTO getReceiptDetails(Long idReceipt) {
        Optional<InventoryReceipt> optionalReceipt = receiptRepository.findById(idReceipt);
        if (optionalReceipt.isEmpty()) {
            throw new RuntimeException("Receipt not found with ID: " + idReceipt);
        }
        InventoryReceipt receipt = optionalReceipt.get();

        InventoryReceiptDetailsDTO dto = new InventoryReceiptDetailsDTO();
        dto.setIdReceipt(receipt.getIdReceipt());
        dto.setCreateDate(receipt.getCreateDate());
        dto.setNote(receipt.getNote());
        dto.setTotalValue(receipt.getTotalValue());
        dto.setImporterName(receipt.getUser() != null ? receipt.getUser().getFullName() : TextBundle.getText("label.status.unknown"));

        java.util.List<InventoryReceiptDetail> details = receipt.getDetails();
        if (details == null || details.isEmpty()) {
            details = receiptDetailRepository.findByInventoryReceipt_IdReceipt(receipt.getIdReceipt());
        }

        java.util.List<ReceiptDetailItemDTO> items = new java.util.ArrayList<>();
        for (InventoryReceiptDetail detail : details) {
            ReceiptDetailItemDTO item = new ReceiptDetailItemDTO();
            item.setQuantity(detail.getQuantity());
            item.setPrice(detail.getPrice());
            item.setTotalValue(detail.getTotalValue());
            item.setNote(detail.getNote());
            if (detail.getProduct() != null) {
                item.setProductName(detail.getProduct().getName());
                item.setSku(detail.getProduct().getSku());
            } else {
                item.setProductName("Unknown");
                item.setSku("N/A");
            }
            items.add(item);
        }
        dto.setItems(items);

        return dto;
    }

    @Override
    public Page<RecentTransactionDTO> getRecentImports(Integer page, Integer pageSize) {
        Pageable pageable = PageRequest.of(page > 0 ? page - 1 : 0, pageSize > 0 ? pageSize : 10);
        Page<InventoryReceipt> receipts = receiptRepository.findByTotalValueGreaterThanEqualOrderByCreateDateDesc(java.math.BigDecimal.ZERO, pageable);
        
        return receipts.map(receipt -> {
            RecentTransactionDTO dto = new RecentTransactionDTO();
            dto.setId(receipt.getIdReceipt());
            dto.setNote(receipt.getNote());
            dto.setTransactionDate(receipt.getCreateDate());
            dto.setTotalValue(receipt.getTotalValue());
            dto.setImporterName(receipt.getUser() != null ? receipt.getUser().getFullName() : TextBundle.getText("label.status.unknown"));
            dto.setTransactionType("RECEIPT");
            
            java.util.List<InventoryReceiptDetail> details = receipt.getDetails();
            if (details == null || details.isEmpty()) {
                details = receiptDetailRepository.findByInventoryReceipt_IdReceipt(receipt.getIdReceipt());
            }

            int size = details.size();
            dto.setItemCount(size);

            int totalQty = 0;
            for (InventoryReceiptDetail d : details) {
                totalQty += (d.getQuantity() != null) ? d.getQuantity() : 0;
            }
            dto.setQuantity(totalQty);

            if (size > 1) {
                dto.setProductName(java.text.MessageFormat.format(TextBundle.getText("label.inventory.import.lot"), size));
            } else if (size == 1) {
                InventoryReceiptDetail detail = details.get(0);
                dto.setProductName(detail.getProduct() != null ? detail.getProduct().getName() : TextBundle.getText("label.status.unknown"));
            } else {
                dto.setProductName(TextBundle.getText("label.inventory.import.empty"));
            }
            
            return dto;
        });
    }

    @Override
    public Page<RecentTransactionDTO> getRecentExports(Integer page, Integer pageSize) {
        Pageable fetchPageable = PageRequest.of(0, 200);
        java.util.List<Order> orders = orderRepository.findByStatusNotOrderByCreateDateDesc(5, fetchPageable);
        java.util.List<InventoryReceipt> negativeReceipts = receiptRepository.findByTotalValueLessThanOrderByCreateDateDesc(java.math.BigDecimal.ZERO, fetchPageable);

        java.util.List<RecentTransactionDTO> combined = new java.util.ArrayList<>();
        
        for (Order order : orders) {
            RecentTransactionDTO dto = new RecentTransactionDTO();
            dto.setId(order.getIdOrder());
            dto.setNote(order.getNote());
            dto.setTransactionDate(order.getCreateDate());
            dto.setTotalValue(order.getTotalPrice() != null ? order.getTotalPrice().negate() : java.math.BigDecimal.ZERO);
            dto.setImporterName(order.getUser() != null ? order.getUser().getFullName() : TextBundle.getText("label.status.unknown"));
            dto.setOrderCode("PF-" + String.format("%05d", order.getIdOrder()));
            dto.setTransactionType("ORDER");
            
            int totalQty = 0;
            int size = order.getOrderDetails() != null ? order.getOrderDetails().size() : 0;
            dto.setItemCount(size);
            if (order.getOrderDetails() != null) {
                for (OrderDetail od : order.getOrderDetails()) {
                    totalQty += od.getQuantity() != null ? od.getQuantity() : 0;
                }
            }
            dto.setQuantity(-totalQty);
            
            if (size > 1) {
                dto.setProductName(java.text.MessageFormat.format(TextBundle.getText("label.inventory.export.order"), size));
            } else if (size == 1) {
                OrderDetail od = order.getOrderDetails().get(0);
                dto.setProductName(od.getProductName() != null ? od.getProductName() : (od.getProduct() != null ? od.getProduct().getName() : TextBundle.getText("label.status.unknown")));
            } else {
                dto.setProductName(TextBundle.getText("label.inventory.order.empty"));
            }
            combined.add(dto);
        }

        for (InventoryReceipt receipt : negativeReceipts) {
            RecentTransactionDTO dto = new RecentTransactionDTO();
            dto.setId(receipt.getIdReceipt());
            dto.setNote(receipt.getNote());
            dto.setTransactionDate(receipt.getCreateDate());
            dto.setTotalValue(receipt.getTotalValue());
            dto.setImporterName(receipt.getUser() != null ? receipt.getUser().getFullName() : TextBundle.getText("label.status.unknown"));
            dto.setOrderCode("ADJ-" + String.format("%05d", receipt.getIdReceipt()));
            dto.setTransactionType("RECEIPT");
            
            java.util.List<InventoryReceiptDetail> details = receipt.getDetails();
            if (details == null || details.isEmpty()) {
                details = receiptDetailRepository.findByInventoryReceipt_IdReceipt(receipt.getIdReceipt());
            }
            
            int size = details != null ? details.size() : 0;
            dto.setItemCount(size);
            
            int totalQty = 0;
            if (details != null) {
                for (InventoryReceiptDetail d : details) {
                    totalQty += d.getQuantity() != null ? d.getQuantity() : 0;
                }
            }
            dto.setQuantity(totalQty);
            
            if (size > 1) {
                dto.setProductName(java.text.MessageFormat.format(TextBundle.getText("label.inventory.adjust.export"), size));
            } else if (size == 1) {
                InventoryReceiptDetail detail = details.get(0);
                dto.setProductName(detail.getProduct() != null ? detail.getProduct().getName() : TextBundle.getText("label.status.unknown"));
            } else {
                dto.setProductName(TextBundle.getText("label.inventory.export.empty"));
            }
            combined.add(dto);
        }

        combined.sort((a, b) -> b.getTransactionDate().compareTo(a.getTransactionDate()));

        int totalElements = combined.size();
        int fromIndex = (page > 0 ? page - 1 : 0) * pageSize;
        if (fromIndex < 0) fromIndex = 0;
        
        java.util.List<RecentTransactionDTO> content = new java.util.ArrayList<>();
        if (fromIndex < totalElements) {
            int toIndex = Math.min(fromIndex + pageSize, totalElements);
            content = combined.subList(fromIndex, toIndex);
        }
        
        Pageable pageable = PageRequest.of(page > 0 ? page - 1 : 0, pageSize > 0 ? pageSize : 10);
        return new org.springframework.data.domain.PageImpl<>(content, pageable, totalElements);
    }

    @Override
    public java.util.List<InventoryReceiptDetailsDTO> getReceiptsReport(java.time.LocalDateTime start, java.time.LocalDateTime end) {
        java.util.List<InventoryReceipt> receipts = receiptRepository.findPositiveReceiptsByDateRange(start, end);
        java.util.List<InventoryReceiptDetailsDTO> result = new java.util.ArrayList<>();
        
        for (InventoryReceipt receipt : receipts) {
            InventoryReceiptDetailsDTO dto = new InventoryReceiptDetailsDTO();
            dto.setIdReceipt(receipt.getIdReceipt());
            dto.setCreateDate(receipt.getCreateDate());
            dto.setNote(receipt.getNote());
            dto.setTotalValue(receipt.getTotalValue());
            dto.setImporterName(receipt.getUser() != null ? receipt.getUser().getFullName() : TextBundle.getText("label.status.unknown"));
            
            java.util.List<InventoryReceiptDetail> details = receipt.getDetails();
            if (details == null || details.isEmpty()) {
                details = receiptDetailRepository.findByInventoryReceipt_IdReceipt(receipt.getIdReceipt());
            }
            
            java.util.List<ReceiptDetailItemDTO> items = new java.util.ArrayList<>();
            for (InventoryReceiptDetail detail : details) {
                ReceiptDetailItemDTO item = new ReceiptDetailItemDTO();
                item.setQuantity(detail.getQuantity());
                item.setPrice(detail.getPrice());
                item.setTotalValue(detail.getTotalValue());
                item.setNote(detail.getNote());
                if (detail.getProduct() != null) {
                    item.setProductName(detail.getProduct().getName());
                    item.setSku(detail.getProduct().getSku());
                } else {
                    item.setProductName("Unknown");
                    item.setSku("N/A");
                }
                items.add(item);
            }
            dto.setItems(items);
            result.add(dto);
        }
        return result;
    }

    @Override
    public java.util.List<RecentTransactionDTO> getExportsReport(java.time.LocalDateTime start, java.time.LocalDateTime end) {
        java.util.List<RecentTransactionDTO> result = new java.util.ArrayList<>();

        // --- 1. Đơn hàng xuất kho ---
        java.util.List<Order> orders = orderRepository.findByCreateDateBetweenAndStatusNot(start, end, 5);
        for (Order order : orders) {
            String statusLabel = mapOrderStatus(order.getStatus());
            String customerName = order.getUser() != null ? order.getUser().getFullName() : TextBundle.getText("label.status.unknown");
            String orderCode = "PF-" + String.format("%05d", order.getIdOrder());

            // Delivery address info
            Address addr = order.getAddress();
            String deliveryName    = addr != null ? addr.getFullName() : customerName;
            String deliveryPhone   = addr != null ? addr.getPhone()    : "";
            String deliveryEmail   = addr != null ? addr.getEmail()    : "";
            String deliveryAddress = addr != null ? addr.getAddress()  : "";

            java.util.List<OrderDetail> details = order.getOrderDetails();
            if (details == null || details.isEmpty()) continue;

            for (OrderDetail od : details) {
                RecentTransactionDTO dto = new RecentTransactionDTO();
                dto.setTransactionType("ORDER");
                dto.setId(order.getIdOrder());
                dto.setOrderCode(orderCode);
                dto.setTransactionDate(order.getCreateDate());
                // Customer & delivery
                dto.setCustomerName(customerName);
                dto.setDeliveryName(deliveryName);
                dto.setDeliveryPhone(deliveryPhone);
                dto.setDeliveryEmail(deliveryEmail);
                dto.setDeliveryAddress(deliveryAddress);
                // Status
                dto.setOrderStatus(order.getStatus());
                dto.setOrderStatusLabel(statusLabel);
                // Order financials
                dto.setSubtotal(order.getSubtotal());
                dto.setDiscountPrice(order.getDiscountPrice());
                dto.setTotalValue(order.getTotalPrice());
                dto.setOrderNote(order.getNote());
                // Product line
                dto.setProductName(od.getProductName() != null ? od.getProductName()
                        : (od.getProduct() != null ? od.getProduct().getName() : "Unknown"));
                dto.setSku(od.getProduct() != null ? od.getProduct().getSku() : "N/A");
                dto.setQuantity(od.getQuantity());
                dto.setUnitPrice(od.getUnitPrice());
                // lineTotal for this product line
                dto.setNote(od.getProductName()); // reuse note field for line reference if needed
                result.add(dto);
            }
        }

        // --- 2. Phiếu điều chỉnh kho âm ---
        java.util.List<InventoryReceipt> negReceipts = receiptRepository.findByCreateDateBetweenAndTotalValueLessThan(start, end, java.math.BigDecimal.ZERO);
        for (InventoryReceipt receipt : negReceipts) {
            java.util.List<InventoryReceiptDetail> details = receipt.getDetails();
            if (details == null || details.isEmpty()) {
                details = receiptDetailRepository.findByInventoryReceipt_IdReceipt(receipt.getIdReceipt());
            }
            String adjCode = "ADJ-" + String.format("%05d", receipt.getIdReceipt());
            String importerName = receipt.getUser() != null ? receipt.getUser().getFullName() : TextBundle.getText("label.status.unknown");

            if (details == null || details.isEmpty()) {
                // Phiếu rỗng — vẫn xuất 1 dòng tổng
                RecentTransactionDTO dto = new RecentTransactionDTO();
                dto.setTransactionType("RECEIPT");
                dto.setOrderCode(adjCode);
                dto.setTransactionDate(receipt.getCreateDate());
                dto.setImporterName(importerName);
                dto.setTotalValue(receipt.getTotalValue());
                dto.setProductName(TextBundle.getText("label.inventory.export.empty"));
                result.add(dto);
            } else {
                for (InventoryReceiptDetail d : details) {
                    RecentTransactionDTO dto = new RecentTransactionDTO();
                    dto.setTransactionType("RECEIPT");
                    dto.setOrderCode(adjCode);
                    dto.setTransactionDate(receipt.getCreateDate());
                    dto.setImporterName(importerName);
                    dto.setNote(d.getNote());
                    dto.setProductName(d.getProduct() != null ? d.getProduct().getName() : "Unknown");
                    dto.setSku(d.getProduct() != null ? d.getProduct().getSku() : "N/A");
                    dto.setQuantity(d.getQuantity());
                    dto.setUnitPrice(d.getPrice());
                    dto.setTotalValue(d.getTotalValue());
                    result.add(dto);
                }
            }
        }

        result.sort((a, b) -> b.getTransactionDate().compareTo(a.getTransactionDate()));
        return result;
    }

    private String mapOrderStatus(Integer status) {
        if (status == null) return TextBundle.getText("label.status.unknown");
        switch (status) {
            case 1: return TextBundle.getText("label.status.pending");
            case 2: return TextBundle.getText("label.status.processing");
            case 3: return TextBundle.getText("label.status.shipping");
            case 4: return TextBundle.getText("label.status.completed");
            case 5: return TextBundle.getText("label.status.cancelled");
            default: return TextBundle.getText("label.status.unknown");
        }
    }
}
