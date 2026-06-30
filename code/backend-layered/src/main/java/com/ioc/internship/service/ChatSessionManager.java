package com.ioc.internship.service;

import com.ioc.internship.dto.ChatMessageDto;
import java.util.List;

public interface ChatSessionManager {
    void saveSession(String sessionId, List<ChatMessageDto> messages);
    List<ChatMessageDto> getSession(String sessionId);
    void clearSession(String sessionId);
}
