package com.ioc.internship.dto;

import com.ioc.internship.common.constants.SystemConstants;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.io.Serializable;
import java.time.LocalDateTime;

public class ChatMessageDto implements Serializable {
    private static final long serialVersionUID = 1L;

    private String senderType;
    private String senderName;

    @NotBlank(message = "{err.chat.content.required}")
    @Size(max = SystemConstants.CHAT_MESSAGE_MAX_LENGTH, message = "{err.chat.content.max.length}")
    private String content;

    private Long productId;
    private String productName;
    private Double productPrice;
    private String productSlug;
    private String productSku;
    private String productImage;
    private LocalDateTime timestamp;

    public ChatMessageDto() {}

    public ChatMessageDto(String senderType, String senderName, String content) {
        this.senderType = senderType;
        this.senderName = senderName;
        this.content = content;
        this.timestamp = LocalDateTime.now();
    }

    public ChatMessageDto(String senderType, String senderName, String content, Long productId, String productName, Double productPrice, String productSlug, LocalDateTime timestamp) {
        this.senderType = senderType;
        this.senderName = senderName;
        this.content = content;
        this.productId = productId;
        this.productName = productName;
        this.productPrice = productPrice;
        this.productSlug = productSlug;
        this.timestamp = timestamp != null ? timestamp : LocalDateTime.now();
    }

    public ChatMessageDto(String senderType, String senderName, String content, Long productId, String productName, Double productPrice, String productSlug, String productSku, String productImage, LocalDateTime timestamp) {
        this.senderType = senderType;
        this.senderName = senderName;
        this.content = content;
        this.productId = productId;
        this.productName = productName;
        this.productPrice = productPrice;
        this.productSlug = productSlug;
        this.productSku = productSku;
        this.productImage = productImage;
        this.timestamp = timestamp != null ? timestamp : LocalDateTime.now();
    }

    public String getSenderType() {
        return senderType;
    }

    public void setSenderType(String senderType) {
        this.senderType = senderType;
    }

    public String getSenderName() {
        return senderName;
    }

    public void setSenderName(String senderName) {
        this.senderName = senderName;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName;
    }

    public Double getProductPrice() {
        return productPrice;
    }

    public void setProductPrice(Double productPrice) {
        this.productPrice = productPrice;
    }

    public String getProductSlug() {
        return productSlug;
    }

    public void setProductSlug(String productSlug) {
        this.productSlug = productSlug;
    }

    public String getProductSku() {
        return productSku;
    }

    public void setProductSku(String productSku) {
        this.productSku = productSku;
    }

    public String getProductImage() {
        return productImage;
    }

    public void setProductImage(String productImage) {
        this.productImage = productImage;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }
}
