package com.ioc.internship.dto.request;

import com.ioc.internship.common.constants.SystemConstants;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class MessageRequest {

    @NotBlank(message = "{err.chat.content.required}")
    @Size(max = SystemConstants.CHAT_MESSAGE_MAX_LENGTH, message = "{err.chat.content.max.length}")
    private String content;
    private Long productId;
    private Long conversationId;

    public MessageRequest() {}

    public MessageRequest(String content) {
        this.content = content;
    }

    public MessageRequest(String content, Long productId) {
        this.content = content;
        this.productId = productId;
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

    public Long getConversationId() {
        return conversationId;
    }

    public void setConversationId(Long conversationId) {
        this.conversationId = conversationId;
    }
}
