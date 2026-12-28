package com.ioc.internship.service.impl;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.dto.inventory.*;
import com.ioc.internship.entity.*;
import com.ioc.internship.repository.*;
import com.ioc.internship.service.InventoryService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
public class InventoryServiceImpl implements InventoryService {

    @Value("${app.order.code-prefix:" + SystemConstants.DEFAULT_ORDER_CODE_PREFIX + "}")
    private String orderCodePrefix;

    @Value("${app.inventory.adjust-code-prefix:" + SystemConstants.DEFAULT_ADJUST_CODE_PREFIX + "}")
    private String adjustCodePrefix;

    @Value("${app.inventory.recent-export-fetch-limit:200}")
    private int recentExportFetchLimit;

    private final ProductRepository productRepository;
    private final InventoryReceiptRepository receiptRepository;
    private final InventoryReceiptDetailRepository receiptDetailRepository;
    private final OrderDetailRepository orderDetailRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    public InventoryServiceImpl(
            ProductRepository productRepository,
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
        int safePage = (page != null && page > 0) ? page - 1 : 0;
        int safeSize = (pageSize != null && pageSize > 0) ? pageSize : SystemConstants.DEFAULT_PAGE_SIZE;
        Pageable pageable = PageRequest.of(safePage, safeSize);
        String keywordPattern = (keyword != null && !keyword.trim().isEmpty())
                ? "%" + keyword.trim().toLowerCase(Locale.ROOT) + "%"
                : null;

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
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.product.not.found")));

        int currentQuantity = product.getQuantity() != null ? product.getQuantity() : 0;
        product.setQuantity(currentQuantity + request.getQuantity());
        productRepository.save(product);

        InventoryReceipt receipt = new InventoryReceipt();
        if (userId != null) {
            userRepository.findById(userId).ifPresent(receipt::setUser);
        }
        receipt.setNote(request.getNote());
        BigDecimal totalValue = request.getQuantity() < 0
                ? request.getImportPrice().abs().multiply(BigDecimal.valueOf(request.getQuantity()))
                : request.getImportPrice().multiply(BigDecimal.valueOf(request.getQuantity()));
        receipt.setTotalValue(totalValue);
        receipt = receiptRepository.save(receipt);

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
        receipt = receiptRepository.save(receipt);

        for (BulkImportItemDTO item : request.getItems()) {
            Product product = productRepository.findById(item.getProductId())
                    .orElseThrow(() -> new RuntimeException(
                            TextBundle.format("err.product.not.found.id", String.valueOf(item.getProductId()))));

            int currentQuantity = product.getQuantity() != null ? product.getQuantity() : 0;
            product.setQuantity(currentQuantity + item.getQuantity());

            if (item.getSellingPrice() != null && item.getSellingPrice().compareTo(BigDecimal.ZERO) > 0) {
                product.setPrice(item.getSellingPrice());
            }
            productRepository.save(product);

            BigDecimal totalItemValue = item.getQuantity() < 0
                    ? item.getImportPrice().abs().multiply(BigDecimal.valueOf(item.getQuantity()))
                    : item.getImportPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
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

        receipt.setTotalValue(totalReceiptValue);
        receiptRepository.save(receipt);
    }

    @Override
    public InventoryReceiptDetailsDTO getReceiptDetails(Long idReceipt) {
        Optional<InventoryReceipt> optionalReceipt = receiptRepository.findById(idReceipt);
        if (optionalReceipt.isEmpty()) {
            throw new RuntimeException(TextBundle.format("err.receipt.not.found.id", String.valueOf(idReceipt)));
        }
        return mapReceiptToDetailsDTO(optionalReceipt.get());
    }

    @Override
    public Page<RecentTransactionDTO> getRecentImports(Integer page, Integer pageSize) {
        int safePage = (page != null && page > 0) ? page - 1 : 0;
        int safeSize = (pageSize != null && pageSize > 0) ? pageSize : SystemConstants.DEFAULT_PAGE_SIZE;
        Pageable pageable = PageRequest.of(safePage, safeSize);
        Page<InventoryReceipt> receipts = receiptRepository
                .findByTotalValueGreaterThanEqualOrderByCreateDateDesc(BigDecimal.ZERO, pageable);

        String unknownLabel = TextBundle.getText("label.status.unknown");
        return receipts.map(receipt -> {
            RecentTransactionDTO dto = new RecentTransactionDTO();
            dto.setId(receipt.getIdReceipt());
            dto.setNote(receipt.getNote());
            dto.setTransactionDate(receipt.getCreateDate());
            dto.setTotalValue(receipt.getTotalValue());
            dto.setImporterName(receipt.getUser() != null ? receipt.getUser().getFullName() : unknownLabel);
            dto.setTransactionType(SystemConstants.TRANSACTION_TYPE_RECEIPT);

            List<InventoryReceiptDetail> details = resolveReceiptDetails(receipt);
            int size = details.size();
            dto.setItemCount(size);

            int totalQty = 0;
            for (InventoryReceiptDetail d : details) {
                totalQty += (d.getQuantity() != null) ? d.getQuantity() : 0;
            }
            dto.setQuantity(totalQty);

            if (size > 1) {
                dto.setProductName(TextBundle.format("label.inventory.import.lot", size));
            } else if (size == 1) {
                InventoryReceiptDetail detail = details.get(0);
                dto.setProductName(detail.getProduct() != null ? detail.getProduct().getName() : unknownLabel);
            } else {
                dto.setProductName(TextBundle.getText("label.inventory.import.empty"));
            }

            return dto;
        });
    }

    @Override
    public Page<RecentTransactionDTO> getRecentExports(Integer page, Integer pageSize) {
        Pageable fetchPageable = PageRequest.of(0, recentExportFetchLimit);
        List<Order> orders = orderRepository.findByStatusNotOrderByCreateDateDesc(
                SystemConstants.ORDER_STATUS_CANCELLED, fetchPageable);
        List<InventoryReceipt> negativeReceipts = receiptRepository
                .findByTotalValueLessThanOrderByCreateDateDesc(BigDecimal.ZERO, fetchPageable);

        String unknownLabel = TextBundle.getText("label.status.unknown");
        List<RecentTransactionDTO> combined = new ArrayList<>();

        for (Order order : orders) {
            RecentTransactionDTO dto = new RecentTransactionDTO();
            dto.setId(order.getIdOrder());
            dto.setNote(order.getNote());
            dto.setTransactionDate(order.getCreateDate());
            dto.setTotalValue(order.getTotalPrice() != null ? order.getTotalPrice().negate() : BigDecimal.ZERO);
            dto.setImporterName(order.getUser() != null ? order.getUser().getFullName() : unknownLabel);
            dto.setOrderCode(formatCode(orderCodePrefix, order.getIdOrder()));
            dto.setTransactionType(SystemConstants.TRANSACTION_TYPE_ORDER);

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
                dto.setProductName(TextBundle.format("label.inventory.export.order", size));
            } else if (size == 1) {
                OrderDetail od = order.getOrderDetails().get(0);
                dto.setProductName(od.getProductName() != null ? od.getProductName()
                        : (od.getProduct() != null ? od.getProduct().getName() : unknownLabel));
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
            dto.setImporterName(receipt.getUser() != null ? receipt.getUser().getFullName() : unknownLabel);
            dto.setOrderCode(formatCode(adjustCodePrefix, receipt.getIdReceipt()));
            dto.setTransactionType(SystemConstants.TRANSACTION_TYPE_RECEIPT);

            List<InventoryReceiptDetail> details = resolveReceiptDetails(receipt);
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
                dto.setProductName(TextBundle.format("label.inventory.adjust.export", size));
            } else if (size == 1) {
                InventoryReceiptDetail detail = details.get(0);
                dto.setProductName(detail.getProduct() != null ? detail.getProduct().getName() : unknownLabel);
            } else {
                dto.setProductName(TextBundle.getText("label.inventory.export.empty"));
            }
            combined.add(dto);
        }

        combined.sort((a, b) -> b.getTransactionDate().compareTo(a.getTransactionDate()));

        int safePage = (page != null && page > 0) ? page - 1 : 0;
        int safeSize = (pageSize != null && pageSize > 0) ? pageSize : SystemConstants.DEFAULT_PAGE_SIZE;
        int totalElements = combined.size();
        int fromIndex = Math.max(0, safePage * safeSize);

        List<RecentTransactionDTO> content = new ArrayList<>();
        if (fromIndex < totalElements) {
            int toIndex = Math.min(fromIndex + safeSize, totalElements);
            content = combined.subList(fromIndex, toIndex);
        }

        Pageable pageable = PageRequest.of(safePage, safeSize);
        return new PageImpl<>(content, pageable, totalElements);
    }

    @Override
    public List<InventoryReceiptDetailsDTO> getReceiptsReport(LocalDateTime start, LocalDateTime end) {
        List<InventoryReceipt> receipts = receiptRepository.findPositiveReceiptsByDateRange(start, end);
        List<InventoryReceiptDetailsDTO> result = new ArrayList<>();
        for (InventoryReceipt receipt : receipts) {
            result.add(mapReceiptToDetailsDTO(receipt));
        }
        return result;
    }

    @Override
    public List<RecentTransactionDTO> getExportsReport(LocalDateTime start, LocalDateTime end) {
        List<RecentTransactionDTO> result = new ArrayList<>();
        String unknownLabel = TextBundle.getText("label.status.unknown");

        List<Order> orders = orderRepository.findByCreateDateBetweenAndStatusNot(
                start, end, SystemConstants.ORDER_STATUS_CANCELLED);
        for (Order order : orders) {
            String statusLabel = mapOrderStatus(order.getStatus());
            String customerName = order.getUser() != null ? order.getUser().getFullName() : unknownLabel;
            String orderCode = formatCode(orderCodePrefix, order.getIdOrder());

            Address addr = order.getAddress();
            String deliveryName = addr != null ? addr.getFullName() : customerName;
            String deliveryPhone = addr != null ? addr.getPhone() : "";
            String deliveryEmail = addr != null ? addr.getEmail() : "";
            String deliveryAddress = addr != null ? addr.getAddress() : "";

            List<OrderDetail> details = order.getOrderDetails();
            if (details == null || details.isEmpty()) {
                continue;
            }

            for (OrderDetail od : details) {
                RecentTransactionDTO dto = new RecentTransactionDTO();
                dto.setTransactionType(SystemConstants.TRANSACTION_TYPE_ORDER);
                dto.setId(order.getIdOrder());
                dto.setOrderCode(orderCode);
                dto.setTransactionDate(order.getCreateDate());
                dto.setCustomerName(customerName);
                dto.setDeliveryName(deliveryName);
                dto.setDeliveryPhone(deliveryPhone);
                dto.setDeliveryEmail(deliveryEmail);
                dto.setDeliveryAddress(deliveryAddress);
                dto.setOrderStatus(order.getStatus());
                dto.setOrderStatusLabel(statusLabel);
                dto.setSubtotal(order.getSubtotal());
                dto.setDiscountPrice(order.getDiscountPrice());
                dto.setTotalValue(order.getTotalPrice());
                dto.setOrderNote(order.getNote());
                dto.setProductName(od.getProductName() != null ? od.getProductName()
                        : (od.getProduct() != null ? od.getProduct().getName() : unknownLabel));
                dto.setSku(od.getProduct() != null ? od.getProduct().getSku() : SystemConstants.LABEL_NA);
                dto.setQuantity(od.getQuantity());
                dto.setUnitPrice(od.getUnitPrice());
                dto.setNote(od.getProductName());
                result.add(dto);
            }
        }

        List<InventoryReceipt> negReceipts = receiptRepository
                .findByCreateDateBetweenAndTotalValueLessThan(start, end, BigDecimal.ZERO);
        for (InventoryReceipt receipt : negReceipts) {
            List<InventoryReceiptDetail> details = resolveReceiptDetails(receipt);
            String adjCode = formatCode(adjustCodePrefix, receipt.getIdReceipt());
            String importerName = receipt.getUser() != null ? receipt.getUser().getFullName() : unknownLabel;

            if (details == null || details.isEmpty()) {
                RecentTransactionDTO dto = new RecentTransactionDTO();
                dto.setTransactionType(SystemConstants.TRANSACTION_TYPE_RECEIPT);
                dto.setOrderCode(adjCode);
                dto.setTransactionDate(receipt.getCreateDate());
                dto.setImporterName(importerName);
                dto.setTotalValue(receipt.getTotalValue());
                dto.setProductName(TextBundle.getText("label.inventory.export.empty"));
                result.add(dto);
            } else {
                for (InventoryReceiptDetail d : details) {
                    RecentTransactionDTO dto = new RecentTransactionDTO();
                    dto.setTransactionType(SystemConstants.TRANSACTION_TYPE_RECEIPT);
                    dto.setOrderCode(adjCode);
                    dto.setTransactionDate(receipt.getCreateDate());
                    dto.setImporterName(importerName);
                    dto.setNote(d.getNote());
                    dto.setProductName(d.getProduct() != null ? d.getProduct().getName() : unknownLabel);
                    dto.setSku(d.getProduct() != null ? d.getProduct().getSku() : SystemConstants.LABEL_NA);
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

    private InventoryReceiptDetailsDTO mapReceiptToDetailsDTO(InventoryReceipt receipt) {
        String unknownLabel = TextBundle.getText("label.status.unknown");
        InventoryReceiptDetailsDTO dto = new InventoryReceiptDetailsDTO();
        dto.setIdReceipt(receipt.getIdReceipt());
        dto.setCreateDate(receipt.getCreateDate());
        dto.setNote(receipt.getNote());
        dto.setTotalValue(receipt.getTotalValue());
        dto.setImporterName(receipt.getUser() != null ? receipt.getUser().getFullName() : unknownLabel);

        List<InventoryReceiptDetail> details = resolveReceiptDetails(receipt);
        List<ReceiptDetailItemDTO> items = new ArrayList<>();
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
                item.setProductName(unknownLabel);
                item.setSku(SystemConstants.LABEL_NA);
            }
            items.add(item);
        }
        dto.setItems(items);
        return dto;
    }

    private List<InventoryReceiptDetail> resolveReceiptDetails(InventoryReceipt receipt) {
        List<InventoryReceiptDetail> details = receipt.getDetails();
        if (details == null || details.isEmpty()) {
            details = receiptDetailRepository.findByInventoryReceipt_IdReceipt(receipt.getIdReceipt());
        }
        return details;
    }

    private String formatCode(String prefix, Long id) {
        return prefix + String.format(SystemConstants.CODE_FIVE_DIGIT_FORMAT, id);
    }

    private String mapOrderStatus(Integer status) {
        if (status == null) {
            return TextBundle.getText("label.status.unknown");
        }
        return switch (status) {
            case SystemConstants.ORDER_STATUS_PENDING -> TextBundle.getText("label.status.pending");
            case SystemConstants.ORDER_STATUS_PROCESSING -> TextBundle.getText("label.status.processing");
            case SystemConstants.ORDER_STATUS_SHIPPING -> TextBundle.getText("label.status.shipping");
            case SystemConstants.ORDER_STATUS_COMPLETED -> TextBundle.getText("label.status.completed");
            case SystemConstants.ORDER_STATUS_CANCELLED -> TextBundle.getText("label.status.cancelled");
            default -> TextBundle.getText("label.status.unknown");
        };
    }
}
