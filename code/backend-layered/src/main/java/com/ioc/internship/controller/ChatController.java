package com.ioc.internship.controller;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.dto.ChatMessageDto;
import com.ioc.internship.dto.request.GuestMessageRequest;
import com.ioc.internship.dto.request.MessageRequest;
import com.ioc.internship.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import org.springframework.web.client.HttpClientErrorException;
import java.util.List;
import java.util.Map;

@RestController
@Validated
@RequestMapping("/api/v1/chat")
public class ChatController {

    @Autowired
    private ChatService chatService;

    // ==========================================
    // 1. GUEST CHAT ENDPOINTS (PUBLIC)
    // ==========================================

    @PostMapping("/guest/message")
    public ResponseEntity<?> sendGuestMessage(@Valid @RequestBody GuestMessageRequest request) {
        try {
            ChatMessageDto response = chatService.sendMessageFromGuest(request.getSessionId(), request.getContent());
            return ResponseEntity.ok(response);
        } catch (HttpClientErrorException e) {
            return ResponseEntity.status(e.getStatusCode()).body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @GetMapping("/guest/history")
    public ResponseEntity<?> getGuestHistory(@RequestParam("sessionId") String sessionId) {
        try {
            List<ChatMessageDto> history = chatService.getGuestHistory(sessionId);
            return ResponseEntity.ok(history != null ? history : List.of());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PostMapping("/guest/clear")
    public ResponseEntity<?> clearGuestSession(@RequestBody Map<String, String> request) {
        try {
            String sessionId = request.get("sessionId");
            if (sessionId != null && !sessionId.trim().isEmpty()) {
                chatService.clearGuestSession(sessionId);
            }
            return ResponseEntity.ok(Map.of("success", true, SystemConstants.KEY_MESSAGE, "Đã xóa lịch sử chat của khách vãng lai."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    // ==========================================
    // 2. CUSTOMER CHAT ENDPOINTS (PROTECTED)
    // ==========================================

    @PostMapping("/customer/message")
    public ResponseEntity<?> sendCustomerMessage(@Valid @RequestBody MessageRequest request) {
        try {
            String email = getEmailFromContext();
            ChatMessageDto response = chatService.sendMessageFromCustomer(email, request.getContent(), request.getProductId());
            return ResponseEntity.ok(response);
        } catch (HttpClientErrorException e) {
            return ResponseEntity.status(e.getStatusCode()).body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @GetMapping("/customer/history")
    public ResponseEntity<?> getCustomerHistory() {
        try {
            String email = getEmailFromContext();
            List<ChatMessageDto> history = chatService.getCustomerHistory(email);
            return ResponseEntity.ok(history);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PostMapping("/customer/request-staff")
    public ResponseEntity<?> requestStaff() {
        try {
            String email = getEmailFromContext();
            chatService.requestHumanSupport(email);
            return ResponseEntity.ok(Map.of("success", true, SystemConstants.KEY_MESSAGE, "Đã chuyển yêu cầu hỗ trợ tới nhân viên tư vấn."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PostMapping("/customer/switch-to-ai")
    public ResponseEntity<?> switchToAi() {
        try {
            String email = getEmailFromContext();
            chatService.switchToAiMode(email);
            return ResponseEntity.ok(Map.of("success", true, SystemConstants.KEY_MESSAGE, "Đã chuyển về chế độ Chat AI."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    // ==========================================
    // 3. STAFF CHAT ENDPOINTS (PROTECTED, STAFF/ADMIN ONLY)
    // ==========================================

    @GetMapping("/staff/conversations")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<?> getConversations() {
        try {
            if (!isStaffOrAdmin()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(SystemConstants.KEY_MESSAGE, "Bạn không có quyền thực hiện thao tác này."));
            }
            String email = getEmailFromContext();
            List<Map<String, Object>> conversations = chatService.getConversationsForStaff(email);
            return ResponseEntity.ok(conversations);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PostMapping("/staff/conversations/{id}/assign")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<?> assignConversation(@PathVariable("id") Long conversationId) {
        try {
            if (!isStaffOrAdmin()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(SystemConstants.KEY_MESSAGE, "Bạn không có quyền thực hiện thao tác này."));
            }
            String email = getEmailFromContext();
            chatService.assignConversationToStaff(conversationId, email);
            return ResponseEntity.ok(Map.of("success", true, SystemConstants.KEY_MESSAGE, "Đã nhận hỗ trợ cuộc trò chuyện."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PostMapping("/staff/conversations/{id}/message")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<?> sendStaffMessage(@PathVariable("id") Long conversationId, @Valid @RequestBody MessageRequest request) {
        try {
            if (!isStaffOrAdmin()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(SystemConstants.KEY_MESSAGE, "Bạn không có quyền thực hiện thao tác này."));
            }
            String email = getEmailFromContext();
            ChatMessageDto response = chatService.sendMessageFromStaff(conversationId, email, request.getContent());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PostMapping("/staff/conversations/{id}/close")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<?> closeConversation(@PathVariable("id") Long conversationId) {
        try {
            if (!isStaffOrAdmin()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(SystemConstants.KEY_MESSAGE, "Bạn không có quyền thực hiện thao tác này."));
            }
            chatService.closeStaffConversation(conversationId);
            return ResponseEntity.ok(Map.of("success", true, SystemConstants.KEY_MESSAGE, "Đã đóng cuộc hội thoại và trả về chế độ AI."));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @GetMapping("/staff/conversations/{id}/messages")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<?> getConversationMessages(@PathVariable("id") Long conversationId) {
        try {
            if (!isStaffOrAdmin()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(SystemConstants.KEY_MESSAGE, "Bạn không có quyền thực hiện thao tác này."));
            }
            List<ChatMessageDto> messages = chatService.getConversationMessages(conversationId);
            return ResponseEntity.ok(messages);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    // ==========================================
    // PRIVATE HELPERS
    // ==========================================

    private String getEmailFromContext() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || SystemConstants.ERR_ANONYMOUS_USER.equals(authentication.getPrincipal())) {
            throw new RuntimeException(SystemConstants.ERR_NOT_LOGGED_IN);
        }
        return authentication.getName();
    }

    private boolean isStaffOrAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) return false;
        return auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()) || "ROLE_STAFF".equals(a.getAuthority()));
    }
}
