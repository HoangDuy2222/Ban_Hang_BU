package com.ioc.internship.service.impl;

import com.ioc.internship.dto.ChatMessageDto;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.entity.*;
import com.ioc.internship.repository.ConversationRepository;
import com.ioc.internship.repository.MessageRepository;
import com.ioc.internship.repository.ProductRepository;
import com.ioc.internship.repository.UserRepository;
import com.ioc.internship.service.ChatService;
import com.ioc.internship.service.ChatSessionManager;
import com.ioc.internship.service.GeminiClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ChatServiceImpl implements ChatService {

    private static final Logger log = LoggerFactory.getLogger(ChatServiceImpl.class);

    @Autowired
    private ChatSessionManager chatSessionManager;

    @Autowired
    private GeminiClient geminiClient;

    @Autowired
    private ConversationRepository conversationRepository;

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Override
    public ChatMessageDto sendMessageFromGuest(String sessionId, String content) {
        String cleanContent = sanitizeXss(content);
        log.info(TextBundle.getText("log.chat.guest.message"), sessionId, cleanContent);

        // Load history from session cache
        List<ChatMessageDto> history = chatSessionManager.getSession(sessionId);
        if (history == null) {
            history = new ArrayList<>();
        }

        // Add user message to history
        ChatMessageDto userMsg = new ChatMessageDto("USER", "Khách vãng lai", cleanContent);
        history.add(userMsg);

        // Build Product context for RAG
        String productContext = buildProductContext(cleanContent);

        // Call Gemini
        String aiResponse = geminiClient.generateContent(history, productContext);

        // Add AI response to history
        ChatMessageDto aiMsg = new ChatMessageDto("AI", "DSHOP AI", aiResponse);
        
        // Detect if AI response matches a product from the context, and link it
        linkProductIfMentioned(aiMsg, aiResponse);
        
        history.add(aiMsg);

        // Save back to session cache
        chatSessionManager.saveSession(sessionId, history);

        return aiMsg;
    }

    @Override
    public List<ChatMessageDto> getGuestHistory(String sessionId) {
        return chatSessionManager.getSession(sessionId);
    }

    @Override
    public void clearGuestSession(String sessionId) {
        chatSessionManager.clearSession(sessionId);
    }

    @Override
    @Transactional
    public ChatMessageDto sendMessageFromCustomer(String email, String content, Long productId) {
        String cleanContent = sanitizeXss(content);
        log.info(TextBundle.getText("log.chat.member.message"), email, cleanContent, productId);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.user.not.found.email") + email));

        // Find or create active conversation
        Conversation conversation = conversationRepository
                .findFirstActiveConversationByUser(user.getId(), Arrays.asList("AI", "STAFF"))
                .orElseGet(() -> {
                    Conversation newConv = new Conversation();
                    newConv.setUser(user);
                    newConv.setType("AI");
                    return conversationRepository.save(newConv);
                });

        // Save user message in DB
        Message userMessage = new Message();
        userMessage.setConversation(conversation);
        userMessage.setSender(user);
        userMessage.setSenderType("USER");
        userMessage.setContent(cleanContent);
        userMessage.setMessageType("TEXT");
        if (productId != null) {
            productRepository.findById(productId).ifPresent(userMessage::setProduct);
        }
        messageRepository.save(userMessage);

        // If the chat has been handed over to staff, AI does not reply
        if ("STAFF".equals(conversation.getType())) {
            log.info(TextBundle.getText("log.chat.staff.assigned"), conversation.getId());
            Product product = null;
            if (productId != null) {
                product = productRepository.findById(productId).orElse(null);
            }
            return new ChatMessageDto(
                "USER",
                user.getFullName(),
                cleanContent,
                product != null ? product.getIdProduct() : null,
                product != null ? product.getName() : null,
                product != null ? product.getPrice().doubleValue() : null,
                product != null ? getProductSlug(product) : null,
                product != null ? product.getSku() : null,
                product != null ? getProductImageUrl(product) : null,
                LocalDateTime.now()
            );
        }

        // AI Chat Flow:
        // Get conversation messages
        List<Message> dbMessages = messageRepository.findByConversation_IdOrderByIdAsc(conversation.getId());
        List<ChatMessageDto> history = dbMessages.stream()
                .map(m -> new ChatMessageDto(
                        m.getSenderType(),
                        "USER".equals(m.getSenderType()) ? user.getFullName() : ("STAFF".equals(m.getSenderType()) ? "Dược sĩ tư vấn" : "PharmaFlow AI"),
                        m.getContent(),
                        m.getProduct() != null ? m.getProduct().getIdProduct() : null,
                        m.getProduct() != null ? m.getProduct().getName() : null,
                        m.getProduct() != null ? m.getProduct().getPrice().doubleValue() : null,
                        m.getProduct() != null ? getProductSlug(m.getProduct()) : null,
                        m.getProduct() != null ? m.getProduct().getSku() : null,
                        m.getProduct() != null ? getProductImageUrl(m.getProduct()) : null,
                        m.getCreateDate()
                ))
                .collect(Collectors.toList());

        // Build Product context for RAG
        String productContext = buildProductContext(cleanContent);

        // Call Gemini
        String aiResponse = geminiClient.generateContent(history, productContext);

        // Save AI message to DB
        Message aiMessage = new Message();
        aiMessage.setConversation(conversation);
        aiMessage.setSender(null); // AI is null
        aiMessage.setSenderType("AI");
        aiMessage.setContent(aiResponse);
        aiMessage.setMessageType("TEXT");

        // Link product if mentioned
        ChatMessageDto aiMsgDto = new ChatMessageDto("AI", "DSHOP AI", aiResponse);
        linkProductIfMentioned(aiMsgDto, aiResponse);
        if (aiMsgDto.getProductId() != null) {
            productRepository.findById(aiMsgDto.getProductId()).ifPresent(aiMessage::setProduct);
        }

        messageRepository.save(aiMessage);

        aiMsgDto.setTimestamp(LocalDateTime.now());
        return aiMsgDto;
    }

    @Override
    public List<ChatMessageDto> getCustomerHistory(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng với email: " + email));

        Optional<Conversation> activeConv = conversationRepository
                .findFirstActiveConversationByUser(user.getId(), Arrays.asList("AI", "STAFF"));

        if (activeConv.isPresent()) {
            return getConversationMessages(activeConv.get().getId());
        }

        return new ArrayList<>();
    }

    @Override
    @Transactional
    public void requestHumanSupport(String email) {
        log.info(TextBundle.getText("log.chat.request.staff.log"), email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.user.not.found.email") + email));

        Conversation conversation = conversationRepository
                .findFirstActiveConversationByUser(user.getId(), Arrays.asList("AI", "STAFF"))
                .orElseGet(() -> {
                    Conversation newConv = new Conversation();
                    newConv.setUser(user);
                    newConv.setType("AI");
                    return conversationRepository.save(newConv);
                });

        if ("AI".equals(conversation.getType())) {
            conversation.setType("STAFF");
            conversationRepository.save(conversation);

            // Add system announcement message
            Message announcement = new Message();
            announcement.setConversation(conversation);
            announcement.setSenderType("AI"); // mark as system/AI
            announcement.setContent(TextBundle.getText("msg.chat.request.staff"));
            announcement.setMessageType("TEXT");
            messageRepository.save(announcement);
        }
    }

    @Override
    @Transactional
    public void switchToAiMode(String email) {
        log.info(TextBundle.getText("log.chat.switch.to.ai.log"), email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.user.not.found.email") + email));

        conversationRepository
                .findFirstActiveConversationByUser(user.getId(), Arrays.asList("AI", "STAFF"))
                .ifPresent(conversation -> {
                    if ("STAFF".equals(conversation.getType())) {
                        conversation.setType("AI");
                        conversation.setStaff(null);
                        conversationRepository.save(conversation);

                        // Add system notification message
                        Message notify = new Message();
                        notify.setConversation(conversation);
                        notify.setSenderType("AI");
                        notify.setContent(TextBundle.getText("msg.chat.switch.to.ai"));
                        notify.setMessageType("TEXT");
                        messageRepository.save(notify);
                    }
                });
    }

    @Override
    public List<Map<String, Object>> getConversationsForStaff(String email) {
        User staff = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy nhân viên với email: " + email));

        List<Conversation> conversations = conversationRepository.findAllByOrderByIdDesc();
        
        List<Map<String, Object>> result = new ArrayList<>();
        for (Conversation c : conversations) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", c.getId());
            map.put("customerName", c.getUser() != null ? c.getUser().getFullName() : "Khách hàng ẩn danh");
            map.put("customerEmail", c.getUser() != null ? c.getUser().getEmail() : "");
            map.put("type", c.getType());
            map.put("isAssignedToMe", c.getStaff() != null && staff.getId().equals(c.getStaff().getId()));
            map.put("assignedStaffName", c.getStaff() != null ? c.getStaff().getFullName() : null);
            map.put("createDate", c.getCreateDate());
            
            // Get last message
            List<Message> msgs = messageRepository.findByConversation_IdOrderByIdAsc(c.getId());
            if (!msgs.isEmpty()) {
                Message lastMsg = msgs.get(msgs.size() - 1);
                map.put("lastMessage", lastMsg.getContent());
                map.put("lastMessageTime", lastMsg.getCreateDate());
            } else {
                map.put("lastMessage", "");
                map.put("lastMessageTime", c.getCreateDate());
            }
            
            result.add(map);
        }

        return result;
    }

    @Override
    @Transactional
    public void assignConversationToStaff(Long conversationId, String email) {
        log.info(TextBundle.getText("log.chat.staff.takeover"), email, conversationId);
        User staff = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.staff.not.found.email") + email));

        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.chat.conversation.not.found") + conversationId));

        conversation.setStaff(staff);
        conversation.setType("STAFF");
        conversationRepository.save(conversation);

        // Notify client
        Message notify = new Message();
        notify.setConversation(conversation);
        notify.setSender(staff);
        notify.setSenderType("STAFF");
        notify.setContent(java.text.MessageFormat.format(TextBundle.getText("msg.chat.staff.joined"), staff.getFullName()));
        notify.setMessageType("TEXT");
        messageRepository.save(notify);
    }

    @Override
    @Transactional
    public ChatMessageDto sendMessageFromStaff(Long conversationId, String email, String content) {
        String cleanContent = sanitizeXss(content);
        log.info(TextBundle.getText("log.chat.staff.message"), email, conversationId, cleanContent);

        User staff = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.staff.not.found.email") + email));

        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.chat.conversation.not.found") + conversationId));

        Message staffMsg = new Message();
        staffMsg.setConversation(conversation);
        staffMsg.setSender(staff);
        staffMsg.setSenderType("STAFF");
        staffMsg.setContent(cleanContent);
        staffMsg.setMessageType("TEXT");
        messageRepository.save(staffMsg);

        return new ChatMessageDto("STAFF", staff.getFullName(), cleanContent);
    }

    @Override
    @Transactional
    public void closeStaffConversation(Long conversationId) {
        log.info(TextBundle.getText("log.chat.staff.closed"), conversationId);
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.chat.conversation.not.found") + conversationId));

        conversation.setType("AI");
        conversation.setStaff(null);
        conversationRepository.save(conversation);

        // Add closing announcement message (must contain keyword that frontend polls for)
        Message closeAnnounce = new Message();
        closeAnnounce.setConversation(conversation);
        closeAnnounce.setSenderType("AI");
        closeAnnounce.setContent(TextBundle.getText("msg.chat.close.session"));
        closeAnnounce.setMessageType("TEXT");
        messageRepository.save(closeAnnounce);
    }

    @Override
    public List<ChatMessageDto> getConversationMessages(Long conversationId) {
        List<Message> dbMessages = messageRepository.findByConversation_IdOrderByIdAsc(conversationId);
        
        return dbMessages.stream()
                .map(m -> {
                    String senderName = "DSHOP AI";
                    if ("USER".equals(m.getSenderType()) && m.getConversation().getUser() != null) {
                        senderName = m.getConversation().getUser().getFullName();
                    } else if ("STAFF".equals(m.getSenderType()) && m.getSender() != null) {
                        senderName = m.getSender().getFullName();
                    }
                    
                    return new ChatMessageDto(
                            m.getSenderType(),
                            senderName,
                            m.getContent(),
                            m.getProduct() != null ? m.getProduct().getIdProduct() : null,
                            m.getProduct() != null ? m.getProduct().getName() : null,
                            m.getProduct() != null ? m.getProduct().getPrice().doubleValue() : null,
                            m.getProduct() != null ? getProductSlug(m.getProduct()) : null,
                            m.getProduct() != null ? m.getProduct().getSku() : null,
                            m.getProduct() != null ? getProductImageUrl(m.getProduct()) : null,
                            m.getCreateDate()
                    );
                })
                .collect(Collectors.toList());
    }

    // --- Helper Methods ---

    private String getProductImageUrl(Product product) {
        if (product.getImages() == null || product.getImages().isEmpty()) {
            return "";
        }
        return product.getImages().stream()
                .filter(img -> Boolean.TRUE.equals(img.getPrimaryImage()))
                .map(ProductImage::getUrlImage)
                .findFirst()
                .orElse(product.getImages().get(0).getUrlImage());
    }

    private String sanitizeXss(String input) {
        if (input == null) return null;
        return input.replace("&", "&amp;")
                    .replace("<", "&lt;")
                    .replace(">", "&gt;")
                    .replace("\"", "&quot;")
                    .replace("'", "&#x27;")
                    .replace("/", "&#x2F;");
    }

    private String getProductSlug(Product product) {
        // Create slug from product name (remove signs, lowercase, replace spaces with dashes)
        if (product.getName() == null) return "";
        String name = product.getName().toLowerCase();
        
        // Very basic slugification
        String slug = name.replaceAll("[áàảãạăắằẳẵặâấầẩẫậ]", "a")
                          .replaceAll("[éèẻẽẹêếềểễệ]", "e")
                          .replaceAll("[íìỉĩị]", "i")
                          .replaceAll("[óòỏõọôốồổỗộơớờởỡợ]", "o")
                          .replaceAll("[úùủũụưứừửữự]", "u")
                          .replaceAll("[ýỳỷỹỵ]", "y")
                          .replaceAll("đ", "d")
                          .replaceAll("[^a-z0-9\\s]", "")
                          .replaceAll("\\s+", "-");
        return slug;
    }

    private String buildProductContext(String userMessage) {
        StringBuilder sb = new StringBuilder();
        sb.append("[DANH SÁCH DƯỢC PHẨM CÓ SẴN TRONG CỬA HÀNG]:\n");

        List<Product> products = new ArrayList<>();
        String lowerMsg = userMessage.toLowerCase();
        List<Product> allProducts = productRepository.findAll();
        
        for (Product p : allProducts) {
            boolean matches = false;
            
            if (p.getName() != null && lowerMsg.contains(p.getName().toLowerCase())) {
                matches = true;
            } else if (p.getBrand() != null && lowerMsg.contains(p.getBrand().toLowerCase())) {
                matches = true;
            } else if (p.getDescription() != null && lowerMsg.contains(p.getDescription().toLowerCase())) {
                matches = true;
            } else if (p.getDetail() != null && lowerMsg.contains(p.getDetail().toLowerCase())) {
                matches = true;
            }
            
            if (!matches) {
                String[] tokens = lowerMsg.split("\\s+");
                for (String t : tokens) {
                    if (t.length() > 3 && p.getName().toLowerCase().contains(t)) {
                        matches = true;
                        break;
                    }
                }
            }

            if (matches) {
                products.add(p);
            }
        }

        // Fallback to top 5 products if no direct match
        if (products.isEmpty() && !allProducts.isEmpty()) {
            products = allProducts.subList(0, Math.min(5, allProducts.size()));
        }

        for (Product p : products) {
            sb.append(String.format("- Tên: %s\n", p.getName()));
            sb.append(String.format("  Mã sản phẩm: %d\n", p.getIdProduct()));
            sb.append(String.format("  SKU: %s\n", p.getSku()));
            sb.append(String.format("  Thương hiệu: %s | Xuất xứ: %s\n", p.getBrand(), p.getOrigin()));
            sb.append(String.format("  Giá bán: %s VND\n", p.getPrice().toString()));
            sb.append(String.format("  Tồn kho: %d\n", p.getQuantity()));
            if (p.getDescription() != null && !p.getDescription().isEmpty()) {
                sb.append(String.format("  Mô tả công dụng: %s\n", p.getDescription()));
            }
            sb.append("\n");
        }

        return sb.toString();
    }

    private void linkProductIfMentioned(ChatMessageDto dto, String aiResponse) {
        // Look for product names mentioned in the response
        List<Product> allProducts = productRepository.findAll();
        for (Product p : allProducts) {
            if (p.getName() != null && aiResponse.toLowerCase().contains(p.getName().toLowerCase())) {
                dto.setProductId(p.getIdProduct());
                dto.setProductName(p.getName());
                dto.setProductPrice(p.getPrice().doubleValue());
                dto.setProductSlug(getProductSlug(p));
                return; // Link only the first matching product
            }
        }
    }
}
