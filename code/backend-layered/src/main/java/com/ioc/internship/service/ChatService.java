package com.ioc.internship.service;

import com.ioc.internship.dto.ChatMessageDto;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import java.util.List;
import java.util.Map;

public interface ChatService {
    // Guest AI chat
    ChatMessageDto sendMessageFromGuest(String sessionId, String content);
    SseEmitter streamMessageFromGuest(String sessionId, String content);
    List<ChatMessageDto> getGuestHistory(String sessionId);
    void clearGuestSession(String sessionId);

    // Customer AI chat (dedicated AI conversations)
    ChatMessageDto sendAiMessageFromCustomer(String email, String content, Long productId, Long conversationId);
    SseEmitter streamAiMessageFromCustomer(String email, String content, Long productId, Long conversationId);
    List<ChatMessageDto> getCustomerAiHistory(String email, Long conversationId);
    Map<String, Object> createNewAiConversation(String email);
    List<Map<String, Object>> getCustomerAiConversations(String email);
    void deleteCustomerAiConversation(String email, Long conversationId);
    void clearAllCustomerAiConversations(String email);

    // Customer Staff consultation chat (dedicated STAFF conversation)
    ChatMessageDto sendStaffSupportMessageFromCustomer(String email, String content, Long productId);
    Map<String, Object> getCustomerStaffHistory(String email);

    // Staff chat management (STAFF & STAFF_CLOSED conversations only)
    List<Map<String, Object>> getConversationsForStaff(String email);
    void assignConversationToStaff(Long conversationId, String email);
    ChatMessageDto sendMessageFromStaff(Long conversationId, String email, String content);
    void closeStaffConversation(Long conversationId, String email);
    List<ChatMessageDto> getConversationMessages(Long conversationId);
}
