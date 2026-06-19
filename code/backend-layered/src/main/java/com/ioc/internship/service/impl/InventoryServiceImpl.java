package com.ioc.internship.service.impl;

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

    public InventoryServiceImpl(ProductRepository productRepository,
                                InventoryReceiptRepository receiptRepository,
                                InventoryReceiptDetailRepository receiptDetailRepository,
                                OrderDetailRepository orderDetailRepository,
                                UserRepository userRepository) {
        this.productRepository = productRepository;
        this.receiptRepository = receiptRepository;
        this.receiptDetailRepository = receiptDetailRepository;
        this.orderDetailRepository = orderDetailRepository;
        this.userRepository = userRepository;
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
        BigDecimal totalValue = request.getImportPrice().multiply(BigDecimal.valueOf(request.getQuantity()));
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
    public Page<RecentTransactionDTO> getRecentImports(Integer page, Integer pageSize) {
        Pageable pageable = PageRequest.of(page > 0 ? page - 1 : 0, pageSize > 0 ? pageSize : 10);
        Page<InventoryReceipt> receipts = receiptRepository.findRecentReceipts(pageable);
        
        return receipts.map(receipt -> {
            RecentTransactionDTO dto = new RecentTransactionDTO();
            dto.setTransactionDate(receipt.getCreateDate());
            dto.setTotalValue(receipt.getTotalValue());
            dto.setImporterName(receipt.getUser() != null ? receipt.getUser().getFullName() : "Unknown");
            
            // Get first detail for summary (assuming 1 detail per receipt for now, based on UI)
            if (receipt.getDetails() != null && !receipt.getDetails().isEmpty()) {
                InventoryReceiptDetail detail = receipt.getDetails().get(0);
                dto.setProductName(detail.getProduct().getName());
                dto.setQuantity(detail.getQuantity());
            } else {
                // If it's loaded lazily, we might need a custom query to fetch details together.
                // For this implementation we can get the details using repository
                var details = receiptDetailRepository.findByInventoryReceipt_IdReceipt(receipt.getIdReceipt());
                if (!details.isEmpty()) {
                    InventoryReceiptDetail detail = details.get(0);
                    dto.setProductName(detail.getProduct() != null ? detail.getProduct().getName() : "Unknown");
                    dto.setQuantity(detail.getQuantity());
                }
            }
            
            return dto;
        });
    }

    @Override
    public Page<RecentTransactionDTO> getRecentExports(Integer page, Integer pageSize) {
        Pageable pageable = PageRequest.of(page > 0 ? page - 1 : 0, pageSize > 0 ? pageSize : 10);
        Page<OrderDetail> orderDetails = orderDetailRepository.findRecentExports(pageable);

        return orderDetails.map(od -> {
            RecentTransactionDTO dto = new RecentTransactionDTO();
            dto.setProductName(od.getProductName() != null ? od.getProductName() : (od.getProduct() != null ? od.getProduct().getName() : "Unknown"));
            dto.setTransactionDate(od.getCreateDate());
            dto.setTotalValue(od.getLineTotal());
            dto.setQuantity(od.getQuantity());
            if (od.getOrder() != null) {
                dto.setOrderCode("PF-" + String.format("%05d", od.getOrder().getIdOrder()));
            }
            return dto;
        });
    }
}
