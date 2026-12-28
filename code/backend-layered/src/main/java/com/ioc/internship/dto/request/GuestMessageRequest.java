package com.ioc.internship.dto.request;

import com.ioc.internship.common.constants.SystemConstants;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class GuestMessageRequest {

    @NotBlank(message = "{err.chat.session.required}")
    private String sessionId;

    @NotBlank(message = "{err.chat.content.required}")
    @Size(max = SystemConstants.CHAT_MESSAGE_MAX_LENGTH, message = "{err.chat.content.max.length}")
    private String content;

    public GuestMessageRequest() {}

    public GuestMessageRequest(String sessionId, String content) {
        this.sessionId = sessionId;
        this.content = content;
    }

    public String getSessionId() {
        return sessionId;
    }

    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }
}
