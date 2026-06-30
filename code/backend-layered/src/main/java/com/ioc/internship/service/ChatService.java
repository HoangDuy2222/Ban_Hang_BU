package com.ioc.internship.service;

import com.ioc.internship.dto.ChatMessageDto;
import java.util.List;
import java.util.Map;

public interface ChatService {
    // Guest chat
    ChatMessageDto sendMessageFromGuest(String sessionId, String content);
    List<ChatMessageDto> getGuestHistory(String sessionId);
    void clearGuestSession(String sessionId);

    // Customer chat
    ChatMessageDto sendMessageFromCustomer(String email, String content, Long productId);
    List<ChatMessageDto> getCustomerHistory(String email);
    void requestHumanSupport(String email);
    void switchToAiMode(String email);

    // Staff chat management
    List<Map<String, Object>> getConversationsForStaff(String email);
    void assignConversationToStaff(Long conversationId, String email);
    ChatMessageDto sendMessageFromStaff(Long conversationId, String email, String content);
    void closeStaffConversation(Long conversationId);
    List<ChatMessageDto> getConversationMessages(Long conversationId);
}
