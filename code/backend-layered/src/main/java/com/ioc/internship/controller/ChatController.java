package com.ioc.internship.controller;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.dto.ChatMessageDto;
import com.ioc.internship.dto.request.GuestMessageRequest;
import com.ioc.internship.dto.request.MessageRequest;
import com.ioc.internship.service.ChatService;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;
import java.util.Map;

@RestController
@Validated
@RequestMapping(SystemConstants.API_CHAT_BASE)
public class ChatController {

    @Autowired
    private ChatService chatService;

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

    @PostMapping(value = "/guest/message/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamGuestMessage(
            @Valid @RequestBody GuestMessageRequest request,
            HttpServletResponse response
    ) {
        configureSseHeaders(response);
        return chatService.streamMessageFromGuest(request.getSessionId(), request.getContent());
    }

    @GetMapping("/guest/history")
    public ResponseEntity<?> getGuestHistory(@RequestParam(SystemConstants.KEY_SESSION_ID) String sessionId) {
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
            String sessionId = request.get(SystemConstants.KEY_SESSION_ID);
            if (sessionId != null && !sessionId.trim().isEmpty()) {
                chatService.clearGuestSession(sessionId);
            }
            return ResponseEntity.ok(Map.of(
                    SystemConstants.KEY_SUCCESS, true,
                    SystemConstants.KEY_MESSAGE, TextBundle.getText("msg.chat.guest.cleared")
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PostMapping({"/customer/ai/message", "/customer/message"})
    public ResponseEntity<?> sendCustomerAiMessage(@Valid @RequestBody MessageRequest request) {
        try {
            String email = getEmailFromContext();
            ChatMessageDto response = chatService.sendAiMessageFromCustomer(
                    email, request.getContent(), request.getProductId(), request.getConversationId());
            return ResponseEntity.ok(response);
        } catch (HttpClientErrorException e) {
            return ResponseEntity.status(e.getStatusCode()).body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PostMapping(value = {"/customer/ai/message/stream", "/customer/message/stream"}, produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamCustomerAiMessage(
            @Valid @RequestBody MessageRequest request,
            HttpServletResponse response
    ) {
        configureSseHeaders(response);
        String email = getEmailFromContext();
        return chatService.streamAiMessageFromCustomer(
                email, request.getContent(), request.getProductId(), request.getConversationId());
    }

    @GetMapping({"/customer/ai/history", "/customer/history"})
    public ResponseEntity<?> getCustomerAiHistory(
            @RequestParam(value = "conversationId", required = false) Long conversationId
    ) {
        try {
            String email = getEmailFromContext();
            List<ChatMessageDto> history = chatService.getCustomerAiHistory(email, conversationId);
            return ResponseEntity.ok(history);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PostMapping("/customer/ai/new")
    public ResponseEntity<?> createNewAiConversation() {
        try {
            String email = getEmailFromContext();
            Map<String, Object> result = chatService.createNewAiConversation(email);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @GetMapping("/customer/ai/conversations")
    public ResponseEntity<?> getCustomerAiConversations() {
        try {
            String email = getEmailFromContext();
            List<Map<String, Object>> conversations = chatService.getCustomerAiConversations(email);
            return ResponseEntity.ok(conversations);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @DeleteMapping("/customer/ai/conversations/{id}")
    public ResponseEntity<?> deleteCustomerAiConversation(@PathVariable("id") Long conversationId) {
        try {
            String email = getEmailFromContext();
            chatService.deleteCustomerAiConversation(email, conversationId);
            return ResponseEntity.ok(Map.of(
                    SystemConstants.KEY_SUCCESS, true,
                    SystemConstants.KEY_MESSAGE, TextBundle.getText("msg.chat.ai.deleted")
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @DeleteMapping("/customer/ai/conversations")
    public ResponseEntity<?> clearAllCustomerAiConversations() {
        try {
            String email = getEmailFromContext();
            chatService.clearAllCustomerAiConversations(email);
            return ResponseEntity.ok(Map.of(
                    SystemConstants.KEY_SUCCESS, true,
                    SystemConstants.KEY_MESSAGE, TextBundle.getText("msg.chat.ai.cleared.all")
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PostMapping("/customer/staff/message")
    public ResponseEntity<?> sendCustomerStaffMessage(@Valid @RequestBody MessageRequest request) {
        try {
            String email = getEmailFromContext();
            ChatMessageDto response = chatService.sendStaffSupportMessageFromCustomer(email, request.getContent(), request.getProductId());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @GetMapping("/customer/staff/history")
    public ResponseEntity<?> getCustomerStaffHistory() {
        try {
            String email = getEmailFromContext();
            Map<String, Object> history = chatService.getCustomerStaffHistory(email);
            return ResponseEntity.ok(history);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @GetMapping("/staff/conversations")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<?> getConversations() {
        try {
            if (!isStaffOrAdmin()) {
                return forbiddenResponse();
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
                return forbiddenResponse();
            }
            String email = getEmailFromContext();
            chatService.assignConversationToStaff(conversationId, email);
            return ResponseEntity.ok(Map.of(
                    SystemConstants.KEY_SUCCESS, true,
                    SystemConstants.KEY_MESSAGE, TextBundle.getText("msg.chat.staff.assigned")
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @PostMapping("/staff/conversations/{id}/message")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<?> sendStaffMessage(@PathVariable("id") Long conversationId, @Valid @RequestBody MessageRequest request) {
        try {
            if (!isStaffOrAdmin()) {
                return forbiddenResponse();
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
                return forbiddenResponse();
            }
            String email = getEmailFromContext();
            chatService.closeStaffConversation(conversationId, email);
            return ResponseEntity.ok(Map.of(
                    SystemConstants.KEY_SUCCESS, true,
                    SystemConstants.KEY_MESSAGE, TextBundle.getText("msg.chat.staff.closed.success")
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    @GetMapping("/staff/conversations/{id}/messages")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<?> getConversationMessages(@PathVariable("id") Long conversationId) {
        try {
            if (!isStaffOrAdmin()) {
                return forbiddenResponse();
            }
            List<ChatMessageDto> messages = chatService.getConversationMessages(conversationId);
            return ResponseEntity.ok(messages);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(SystemConstants.KEY_MESSAGE, e.getMessage()));
        }
    }

    private ResponseEntity<Map<String, String>> forbiddenResponse() {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of(SystemConstants.KEY_MESSAGE, TextBundle.getText("err.access.denied")));
    }

    private void configureSseHeaders(HttpServletResponse response) {
        response.setHeader(SystemConstants.HEADER_CACHE_CONTROL, SystemConstants.HEADER_CACHE_CONTROL_NO_CACHE);
        response.setHeader(SystemConstants.HEADER_X_ACCEL_BUFFERING, SystemConstants.HEADER_VALUE_NO);
    }

    private String getEmailFromContext() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || SystemConstants.ANONYMOUS_USER.equals(authentication.getPrincipal())) {
            throw new RuntimeException(TextBundle.getText("err.not.logged.in"));
        }
        return authentication.getName();
    }

    private boolean isStaffOrAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return false;
        }
        return auth.getAuthorities().stream()
                .anyMatch(a -> SystemConstants.ADMIN_ROLE.equals(a.getAuthority())
                        || SystemConstants.STAFF_ROLE.equals(a.getAuthority()));
    }
}
