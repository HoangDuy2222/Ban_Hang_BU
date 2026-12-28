package com.ioc.internship.service.impl;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.common.utils.SlugUtils;
import com.ioc.internship.dto.ChatMessageDto;
import com.ioc.internship.entity.*;
import com.ioc.internship.repository.ConversationRepository;
import com.ioc.internship.repository.MessageRepository;
import com.ioc.internship.repository.ProductRepository;
import com.ioc.internship.repository.UserRepository;
import com.ioc.internship.service.ChatService;
import com.ioc.internship.service.ChatSessionManager;
import com.ioc.internship.service.GeminiClient;
import jakarta.annotation.PreDestroy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;

@Service
public class ChatServiceImpl implements ChatService {

    private static final Logger log = LoggerFactory.getLogger(ChatServiceImpl.class);
    private static final String SSE_WORKER_THREAD_PREFIX = "ai-sse-worker-";

    @Value("${app.chat.sse-timeout-ms:120000}")
    private long sseTimeoutMs;

    @Value("${app.chat.title-max-length:45}")
    private int titleMaxLength;

    private final AtomicInteger sseThreadCounter = new AtomicInteger(0);
    private final ExecutorService sseExecutor = Executors.newCachedThreadPool(r -> {
        Thread thread = new Thread(r);
        thread.setName(SSE_WORKER_THREAD_PREFIX + sseThreadCounter.incrementAndGet());
        thread.setDaemon(true);
        return thread;
    });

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

    @Autowired
    private PlatformTransactionManager transactionManager;

    @PreDestroy
    public void shutdownSseExecutor() {
        sseExecutor.shutdownNow();
    }

    @Override
    public ChatMessageDto sendMessageFromGuest(String sessionId, String content) {
        String cleanContent = sanitizeXss(content);
        log.info(TextBundle.getText("log.chat.guest.message"), sessionId, cleanContent);

        List<ChatMessageDto> history = chatSessionManager.getSession(sessionId);
        if (history == null) {
            history = new ArrayList<>();
        }

        ChatMessageDto userMsg = new ChatMessageDto(
                SystemConstants.CHAT_SENDER_USER,
                TextBundle.getText("label.chat.guest"),
                cleanContent
        );
        history.add(userMsg);

        String sessionContext = buildAiSessionContext(null, null);
        String aiResponse = geminiClient.generateContent(history, sessionContext, null);

        ChatMessageDto aiMsg = new ChatMessageDto(
                SystemConstants.CHAT_SENDER_AI,
                TextBundle.getText("label.chat.ai.name"),
                aiResponse
        );

        TransactionTemplate readTx = new TransactionTemplate(transactionManager);
        readTx.setReadOnly(true);
        readTx.executeWithoutResult(status -> linkProductIfMentioned(aiMsg, aiResponse));

        history.add(aiMsg);
        chatSessionManager.saveSession(sessionId, history);

        return aiMsg;
    }

    @Override
    public SseEmitter streamMessageFromGuest(String sessionId, String content) {
        String cleanContent = sanitizeXss(content);
        log.info(TextBundle.getText("log.chat.guest.message"), sessionId, cleanContent);

        List<ChatMessageDto> existing = chatSessionManager.getSession(sessionId);
        List<ChatMessageDto> history = existing != null ? new ArrayList<>(existing) : new ArrayList<>();

        ChatMessageDto userMsg = new ChatMessageDto(
                SystemConstants.CHAT_SENDER_USER,
                TextBundle.getText("label.chat.guest"),
                cleanContent
        );
        history.add(userMsg);
        chatSessionManager.saveSession(sessionId, history);

        String sessionContext = buildAiSessionContext(null, null);
        List<ChatMessageDto> historySnapshot = new ArrayList<>(history);

        AtomicBoolean finished = new AtomicBoolean(false);
        SseEmitter emitter = createSseEmitter(finished);

        sseExecutor.submit(() -> {
            try {
                String aiResponse = geminiClient.streamGenerateContent(
                        historySnapshot,
                        sessionContext,
                        null,
                        chunk -> sendSseEvent(emitter, finished, SystemConstants.SSE_EVENT_CHUNK, Map.of("text", chunk)),
                        finished::get
                );

                if (aiResponse != null && !aiResponse.isEmpty()) {
                    ChatMessageDto aiMsg = new ChatMessageDto(
                            SystemConstants.CHAT_SENDER_AI,
                            TextBundle.getText("label.chat.ai.name"),
                            aiResponse
                    );
                    TransactionTemplate readTx = new TransactionTemplate(transactionManager);
                    readTx.setReadOnly(true);
                    readTx.executeWithoutResult(status -> linkProductIfMentioned(aiMsg, aiResponse));

                    history.add(aiMsg);
                    chatSessionManager.saveSession(sessionId, history);

                    if (aiMsg.getProductId() != null) {
                        sendSseEvent(emitter, finished, SystemConstants.SSE_EVENT_PRODUCT, aiMsg);
                    }
                }

                sendSseEvent(emitter, finished, SystemConstants.SSE_EVENT_DONE, Map.of("timestamp", LocalDateTime.now().toString()));
                completeEmitter(emitter, finished);
            } catch (Exception e) {
                log.error(TextBundle.getText("log.chat.stream.guest.error"), sessionId, e.getMessage(), e);
                sendSseEvent(emitter, finished, SystemConstants.SSE_EVENT_ERROR,
                        Map.of(SystemConstants.KEY_MESSAGE, TextBundle.getText("err.chat.ai.stream.error")));
                completeEmitter(emitter, finished);
            }
        });

        return emitter;
    }

    @Override
    public List<ChatMessageDto> getGuestHistory(String sessionId) {
        return chatSessionManager.getSession(sessionId);
    }

    @Override
    public void clearGuestSession(String sessionId) {
        chatSessionManager.clearSession(sessionId);
    }

    private Conversation resolveOrCreateAiConversation(User user, Long conversationId) {
        if (conversationId != null) {
            Conversation conv = conversationRepository.findById(conversationId)
                    .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.chat.conversation.not.found") + conversationId));
            if (conv.getUser() == null
                    || !conv.getUser().getId().equals(user.getId())
                    || !SystemConstants.CHAT_TYPE_AI.equals(conv.getType())) {
                throw new RuntimeException(TextBundle.getText("err.chat.ai.conversation.invalid"));
            }
            return conv;
        }
        return conversationRepository
                .findFirstActiveConversationByUser(user.getId(), Collections.singletonList(SystemConstants.CHAT_TYPE_AI))
                .orElseGet(() -> {
                    Conversation newConv = new Conversation();
                    newConv.setUser(user);
                    newConv.setType(SystemConstants.CHAT_TYPE_AI);
                    return conversationRepository.save(newConv);
                });
    }

    @Override
    @Transactional
    public Map<String, Object> createNewAiConversation(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.user.not.found.email") + email));

        Optional<Conversation> latestAi = conversationRepository
                .findFirstActiveConversationByUser(user.getId(), Collections.singletonList(SystemConstants.CHAT_TYPE_AI));

        Conversation targetConv;
        if (latestAi.isPresent() && messageRepository.findByConversation_IdOrderByIdAsc(latestAi.get().getId()).isEmpty()) {
            targetConv = latestAi.get();
        } else {
            Conversation newConv = new Conversation();
            newConv.setUser(user);
            newConv.setType(SystemConstants.CHAT_TYPE_AI);
            targetConv = conversationRepository.save(newConv);
        }

        Map<String, Object> result = new HashMap<>();
        result.put(SystemConstants.KEY_SUCCESS, true);
        result.put("conversationId", targetConv.getId());
        result.put(SystemConstants.KEY_MESSAGE, TextBundle.getText("msg.chat.ai.created"));
        return result;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getCustomerAiConversations(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.user.not.found.email") + email));

        List<Conversation> aiConvs = conversationRepository
                .findActiveConversationsByUser(user.getId(), Collections.singletonList(SystemConstants.CHAT_TYPE_AI));

        List<Map<String, Object>> result = new ArrayList<>();
        for (int i = 0; i < aiConvs.size(); i++) {
            Conversation c = aiConvs.get(i);
            List<Message> msgs = messageRepository.findByConversation_IdOrderByIdAsc(c.getId())
                    .stream()
                    .filter(m -> !SystemConstants.CHAT_SENDER_STAFF.equals(m.getSenderType())
                            && !SystemConstants.CHAT_SENDER_SYSTEM.equals(m.getSenderType()))
                    .filter(m -> !isLegacyModeSwitchAnnouncement(m))
                    .collect(Collectors.toList());

            if (msgs.isEmpty() && i > 0) {
                continue;
            }

            String title = TextBundle.getText("label.chat.new.conversation");
            Optional<Message> firstUserMsg = msgs.stream()
                    .filter(m -> SystemConstants.CHAT_SENDER_USER.equals(m.getSenderType())
                            && m.getContent() != null && !m.getContent().isBlank())
                    .findFirst();
            if (firstUserMsg.isPresent()) {
                String raw = firstUserMsg.get().getContent().trim();
                title = raw.length() > titleMaxLength ? raw.substring(0, titleMaxLength) + "..." : raw;
            }

            String lastMessage = "";
            LocalDateTime lastMessageTime = c.getCreateDate();
            if (!msgs.isEmpty()) {
                Message lastMsg = msgs.get(msgs.size() - 1);
                lastMessage = lastMsg.getContent();
                if (lastMsg.getCreateDate() != null) {
                    lastMessageTime = lastMsg.getCreateDate();
                }
            }

            Map<String, Object> map = new HashMap<>();
            map.put("id", c.getId());
            map.put("title", title);
            map.put("lastMessage", lastMessage);
            map.put("lastMessageTime", lastMessageTime);
            map.put("createDate", c.getCreateDate());
            map.put("messageCount", msgs.size());
            result.add(map);
        }

        return result;
    }

    @Override
    @Transactional
    public void deleteCustomerAiConversation(String email, Long conversationId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.user.not.found.email") + email));

        Conversation conv = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.chat.ai.conversation.invalid")));

        if (conv.getUser() == null
                || !conv.getUser().getId().equals(user.getId())
                || !SystemConstants.CHAT_TYPE_AI.equals(conv.getType())) {
            throw new RuntimeException(TextBundle.getText("err.chat.ai.conversation.invalid"));
        }

        messageRepository.deleteByConversationId(conv.getId());
        conversationRepository.deleteByIds(Collections.singletonList(conv.getId()));
        log.info(TextBundle.getText("log.chat.ai.deleted"), email, conversationId);
    }

    @Override
    @Transactional
    public void clearAllCustomerAiConversations(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.user.not.found.email") + email));

        List<Conversation> aiConvs = conversationRepository
                .findActiveConversationsByUser(user.getId(), Collections.singletonList(SystemConstants.CHAT_TYPE_AI));

        if (aiConvs.isEmpty()) {
            return;
        }

        List<Long> convIds = aiConvs.stream().map(Conversation::getId).collect(Collectors.toList());
        messageRepository.deleteByConversationIds(convIds);
        conversationRepository.deleteByIds(convIds);
        log.info(TextBundle.getText("log.chat.ai.cleared.all"), email, convIds.size());
    }

    @Override
    @Transactional
    public ChatMessageDto sendAiMessageFromCustomer(String email, String content, Long productId, Long conversationId) {
        String cleanContent = sanitizeXss(content);
        log.info(TextBundle.getText("log.chat.member.message"), email, cleanContent, productId);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.user.not.found.email") + email));

        Conversation conversation = resolveOrCreateAiConversation(user, conversationId);

        Message userMessage = new Message();
        userMessage.setConversation(conversation);
        userMessage.setSender(user);
        userMessage.setSenderType(SystemConstants.CHAT_SENDER_USER);
        userMessage.setContent(cleanContent);
        userMessage.setMessageType(SystemConstants.CHAT_MSG_TYPE_TEXT);
        Product attachedProduct = null;
        if (productId != null) {
            attachedProduct = productRepository.findById(productId).orElse(null);
            if (attachedProduct != null) {
                userMessage.setProduct(attachedProduct);
            }
        }
        messageRepository.save(userMessage);

        List<Message> dbMessages = messageRepository.findByConversation_IdOrderByIdAsc(conversation.getId());
        List<ChatMessageDto> history = dbMessages.stream()
                .filter(m -> !SystemConstants.CHAT_SENDER_STAFF.equals(m.getSenderType())
                        && !SystemConstants.CHAT_SENDER_SYSTEM.equals(m.getSenderType()))
                .map(m -> toChatMessageDto(m, user.getFullName()))
                .collect(Collectors.toList());

        String sessionContext = buildAiSessionContext(user, attachedProduct);
        String aiResponse = geminiClient.generateContent(history, sessionContext, email);

        Message aiMessage = new Message();
        aiMessage.setConversation(conversation);
        aiMessage.setSender(null);
        aiMessage.setSenderType(SystemConstants.CHAT_SENDER_AI);
        aiMessage.setContent(aiResponse);
        aiMessage.setMessageType(SystemConstants.CHAT_MSG_TYPE_TEXT);

        ChatMessageDto aiMsgDto = new ChatMessageDto(
                SystemConstants.CHAT_SENDER_AI,
                TextBundle.getText("label.chat.ai.name"),
                aiResponse
        );
        linkProductIfMentioned(aiMsgDto, aiResponse);
        if (aiMsgDto.getProductId() != null) {
            productRepository.findById(aiMsgDto.getProductId()).ifPresent(aiMessage::setProduct);
        }

        messageRepository.save(aiMessage);

        aiMsgDto.setTimestamp(LocalDateTime.now());
        return aiMsgDto;
    }

    @Override
    public SseEmitter streamAiMessageFromCustomer(String email, String content, Long productId, Long conversationId) {
        String cleanContent = sanitizeXss(content);
        log.info(TextBundle.getText("log.chat.member.message"), email, cleanContent, productId);

        TransactionTemplate txTemplate = new TransactionTemplate(transactionManager);
        CustomerStreamContext context = txTemplate.execute(status -> {
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.user.not.found.email") + email));

            Conversation conversation = resolveOrCreateAiConversation(user, conversationId);

            Message userMessage = new Message();
            userMessage.setConversation(conversation);
            userMessage.setSender(user);
            userMessage.setSenderType(SystemConstants.CHAT_SENDER_USER);
            userMessage.setContent(cleanContent);
            userMessage.setMessageType(SystemConstants.CHAT_MSG_TYPE_TEXT);

            Product attachedProduct = null;
            if (productId != null) {
                attachedProduct = productRepository.findById(productId).orElse(null);
                if (attachedProduct != null) {
                    userMessage.setProduct(attachedProduct);
                }
            }
            messageRepository.save(userMessage);

            List<Message> dbMessages = messageRepository.findByConversation_IdOrderByIdAsc(conversation.getId());
            List<ChatMessageDto> history = dbMessages.stream()
                    .filter(m -> !SystemConstants.CHAT_SENDER_STAFF.equals(m.getSenderType())
                            && !SystemConstants.CHAT_SENDER_SYSTEM.equals(m.getSenderType()))
                    .map(m -> toChatMessageDto(m, user.getFullName()))
                    .collect(Collectors.toList());

            String sessionContext = buildAiSessionContext(user, attachedProduct);
            return new CustomerStreamContext(conversation.getId(), history, sessionContext);
        });

        AtomicBoolean finished = new AtomicBoolean(false);
        SseEmitter emitter = createSseEmitter(finished);

        if (context == null) {
            completeEmitter(emitter, finished);
            return emitter;
        }

        sseExecutor.submit(() -> {
            try {
                String aiResponse = geminiClient.streamGenerateContent(
                        context.history(),
                        context.sessionContext(),
                        email,
                        chunk -> sendSseEvent(emitter, finished, SystemConstants.SSE_EVENT_CHUNK, Map.of("text", chunk)),
                        finished::get
                );

                if (aiResponse != null && !aiResponse.isEmpty()) {
                    ChatMessageDto savedAiDto = txTemplate.execute(status -> {
                        Conversation conv = conversationRepository.findById(context.conversationId()).orElse(null);
                        if (conv == null) {
                            return null;
                        }

                        Message aiMessage = new Message();
                        aiMessage.setConversation(conv);
                        aiMessage.setSender(null);
                        aiMessage.setSenderType(SystemConstants.CHAT_SENDER_AI);
                        aiMessage.setContent(aiResponse);
                        aiMessage.setMessageType(SystemConstants.CHAT_MSG_TYPE_TEXT);

                        ChatMessageDto dto = new ChatMessageDto(
                                SystemConstants.CHAT_SENDER_AI,
                                TextBundle.getText("label.chat.ai.name"),
                                aiResponse
                        );
                        linkProductIfMentioned(dto, aiResponse);
                        if (dto.getProductId() != null) {
                            productRepository.findById(dto.getProductId()).ifPresent(aiMessage::setProduct);
                        }

                        messageRepository.save(aiMessage);
                        dto.setTimestamp(LocalDateTime.now());
                        return dto;
                    });

                    if (savedAiDto != null && savedAiDto.getProductId() != null) {
                        sendSseEvent(emitter, finished, SystemConstants.SSE_EVENT_PRODUCT, savedAiDto);
                    }
                }

                sendSseEvent(emitter, finished, SystemConstants.SSE_EVENT_DONE, Map.of(
                        "conversationId", context.conversationId(),
                        "timestamp", LocalDateTime.now().toString()
                ));
                completeEmitter(emitter, finished);
            } catch (Exception e) {
                log.error(TextBundle.getText("log.chat.stream.customer.error"), email, e.getMessage(), e);
                sendSseEvent(emitter, finished, SystemConstants.SSE_EVENT_ERROR,
                        Map.of(SystemConstants.KEY_MESSAGE, TextBundle.getText("err.chat.ai.stream.error")));
                completeEmitter(emitter, finished);
            }
        });

        return emitter;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ChatMessageDto> getCustomerAiHistory(String email, Long conversationId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.user.not.found.email") + email));

        Optional<Conversation> aiConv;
        if (conversationId != null) {
            aiConv = conversationRepository.findById(conversationId)
                    .filter(c -> c.getUser() != null
                            && c.getUser().getId().equals(user.getId())
                            && SystemConstants.CHAT_TYPE_AI.equals(c.getType()));
        } else {
            aiConv = conversationRepository
                    .findFirstActiveConversationByUser(user.getId(), Collections.singletonList(SystemConstants.CHAT_TYPE_AI));
        }

        if (aiConv.isEmpty()) {
            return new ArrayList<>();
        }

        List<Message> dbMessages = messageRepository.findByConversation_IdOrderByIdAsc(aiConv.get().getId());
        return dbMessages.stream()
                .filter(m -> !SystemConstants.CHAT_SENDER_STAFF.equals(m.getSenderType())
                        && !SystemConstants.CHAT_SENDER_SYSTEM.equals(m.getSenderType()))
                .filter(m -> !isLegacyModeSwitchAnnouncement(m))
                .map(m -> toChatMessageDto(m, user.getFullName()))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ChatMessageDto sendStaffSupportMessageFromCustomer(String email, String content, Long productId) {
        String cleanContent = sanitizeXss(content);
        log.info(TextBundle.getText("log.chat.member.message"), email, cleanContent, productId);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.user.not.found.email") + email));

        Conversation conversation = conversationRepository
                .findFirstActiveConversationByUser(user.getId(), Collections.singletonList(SystemConstants.CHAT_TYPE_STAFF))
                .orElseGet(() -> {
                    Conversation newConv = new Conversation();
                    newConv.setUser(user);
                    newConv.setType(SystemConstants.CHAT_TYPE_STAFF);
                    return conversationRepository.save(newConv);
                });

        Message userMessage = new Message();
        userMessage.setConversation(conversation);
        userMessage.setSender(user);
        userMessage.setSenderType(SystemConstants.CHAT_SENDER_USER);
        userMessage.setContent(cleanContent);
        userMessage.setMessageType(SystemConstants.CHAT_MSG_TYPE_TEXT);

        Product attachedProduct = null;
        if (productId != null) {
            attachedProduct = productRepository.findById(productId).orElse(null);
            if (attachedProduct != null) {
                userMessage.setProduct(attachedProduct);
            }
        }
        messageRepository.save(userMessage);

        return new ChatMessageDto(
                SystemConstants.CHAT_SENDER_USER,
                user.getFullName(),
                cleanContent,
                attachedProduct != null ? attachedProduct.getIdProduct() : null,
                attachedProduct != null ? attachedProduct.getName() : null,
                attachedProduct != null ? attachedProduct.getPrice().doubleValue() : null,
                attachedProduct != null ? SlugUtils.toProductSlug(attachedProduct) : null,
                attachedProduct != null ? attachedProduct.getSku() : null,
                attachedProduct != null ? getProductImageUrl(attachedProduct) : null,
                LocalDateTime.now()
        );
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getCustomerStaffHistory(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.user.not.found.email") + email));

        List<Conversation> staffConvs = conversationRepository.findByUserIdAndTypesOrderByIdAsc(
                user.getId(),
                Arrays.asList(SystemConstants.CHAT_TYPE_STAFF, SystemConstants.CHAT_TYPE_STAFF_CLOSED)
        );

        Map<String, Object> result = new HashMap<>();
        if (staffConvs.isEmpty()) {
            result.put("conversationId", null);
            result.put("status", SystemConstants.CHAT_STATUS_IDLE);
            result.put("assignedStaffName", null);
            result.put("messages", Collections.emptyList());
            return result;
        }

        Conversation activeStaffConv = null;
        Conversation lastClosedConv = null;
        for (Conversation conv : staffConvs) {
            if (SystemConstants.CHAT_TYPE_STAFF.equals(conv.getType())) {
                activeStaffConv = conv;
            } else if (SystemConstants.CHAT_TYPE_STAFF_CLOSED.equals(conv.getType())) {
                lastClosedConv = conv;
            }
        }

        if (activeStaffConv != null) {
            result.put("conversationId", activeStaffConv.getId());
            if (activeStaffConv.getStaff() != null) {
                result.put("status", SystemConstants.CHAT_STATUS_ACTIVE);
                result.put("assignedStaffName", activeStaffConv.getStaff().getFullName());
            } else {
                result.put("status", SystemConstants.CHAT_STATUS_WAITING);
                result.put("assignedStaffName", null);
            }
        } else if (lastClosedConv != null) {
            result.put("conversationId", lastClosedConv.getId());
            result.put("status", SystemConstants.CHAT_STATUS_CLOSED);
            result.put("assignedStaffName", null);
        } else {
            result.put("conversationId", null);
            result.put("status", SystemConstants.CHAT_STATUS_IDLE);
            result.put("assignedStaffName", null);
        }

        List<Long> convIds = staffConvs.stream().map(Conversation::getId).collect(Collectors.toList());
        List<Message> allMessages = messageRepository.findByConversation_IdInOrderByIdAsc(convIds);

        List<ChatMessageDto> messageDtos = allMessages.stream()
                .filter(m -> !SystemConstants.CHAT_SENDER_AI.equals(m.getSenderType()))
                .map(m -> toChatMessageDto(m, user.getFullName()))
                .collect(Collectors.toList());

        result.put("messages", messageDtos);
        return result;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getConversationsForStaff(String email) {
        User staff = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.staff.not.found.email") + email));

        List<Conversation> conversations = conversationRepository.findByTypeInOrderByIdDesc(
                Arrays.asList(SystemConstants.CHAT_TYPE_STAFF, SystemConstants.CHAT_TYPE_STAFF_CLOSED)
        );

        String anonymousCustomerLabel = TextBundle.getText("label.chat.anonymous.customer");
        List<Map<String, Object>> result = new ArrayList<>();
        for (Conversation c : conversations) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", c.getId());
            map.put("customerName", c.getUser() != null ? c.getUser().getFullName() : anonymousCustomerLabel);
            map.put("customerEmail", c.getUser() != null ? c.getUser().getEmail() : "");
            map.put("type", c.getType());

            String status;
            if (SystemConstants.CHAT_TYPE_STAFF_CLOSED.equals(c.getType())) {
                status = SystemConstants.CHAT_STATUS_CLOSED;
            } else if (c.getStaff() != null) {
                status = SystemConstants.CHAT_STATUS_ACTIVE;
            } else {
                status = SystemConstants.CHAT_STATUS_PENDING;
            }
            map.put("status", status);
            map.put("isAssignedToMe", c.getStaff() != null && staff.getId().equals(c.getStaff().getId()));
            map.put("assignedStaffName", c.getStaff() != null ? c.getStaff().getFullName() : null);
            map.put("createDate", c.getCreateDate());

            List<Message> msgs = messageRepository.findByConversation_IdOrderByIdAsc(c.getId())
                    .stream()
                    .filter(m -> !SystemConstants.CHAT_SENDER_AI.equals(m.getSenderType()))
                    .collect(Collectors.toList());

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

        result.sort((a, b) -> {
            LocalDateTime tA = (LocalDateTime) a.get("lastMessageTime");
            LocalDateTime tB = (LocalDateTime) b.get("lastMessageTime");
            if (tA == null && tB == null) {
                return 0;
            }
            if (tA == null) {
                return 1;
            }
            if (tB == null) {
                return -1;
            }
            return tB.compareTo(tA);
        });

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

        if (SystemConstants.CHAT_TYPE_STAFF_CLOSED.equals(conversation.getType())) {
            throw new RuntimeException(TextBundle.getText("err.chat.conversation.closed"));
        }

        if (conversation.getStaff() != null) {
            if (conversation.getStaff().getId().equals(staff.getId())) {
                return;
            }
            throw new RuntimeException(TextBundle.getText("err.chat.conversation.assigned.other"));
        }

        conversation.setStaff(staff);
        conversation.setType(SystemConstants.CHAT_TYPE_STAFF);
        conversationRepository.save(conversation);

        Message notify = new Message();
        notify.setConversation(conversation);
        notify.setSender(staff);
        notify.setSenderType(SystemConstants.CHAT_SENDER_SYSTEM);
        notify.setContent(TextBundle.format("msg.chat.staff.joined", staff.getFullName()));
        notify.setMessageType(SystemConstants.CHAT_MSG_TYPE_TEXT);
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

        if (SystemConstants.CHAT_TYPE_STAFF_CLOSED.equals(conversation.getType())) {
            throw new RuntimeException(TextBundle.getText("err.chat.conversation.closed"));
        }

        if (conversation.getStaff() == null || !conversation.getStaff().getId().equals(staff.getId())) {
            throw new RuntimeException(TextBundle.getText("err.chat.conversation.not.assigned"));
        }

        Message staffMsg = new Message();
        staffMsg.setConversation(conversation);
        staffMsg.setSender(staff);
        staffMsg.setSenderType(SystemConstants.CHAT_SENDER_STAFF);
        staffMsg.setContent(cleanContent);
        staffMsg.setMessageType(SystemConstants.CHAT_MSG_TYPE_TEXT);
        messageRepository.save(staffMsg);

        ChatMessageDto dto = new ChatMessageDto(SystemConstants.CHAT_SENDER_STAFF, staff.getFullName(), cleanContent);
        dto.setTimestamp(LocalDateTime.now());
        return dto;
    }

    @Override
    @Transactional
    public void closeStaffConversation(Long conversationId, String email) {
        log.info(TextBundle.getText("log.chat.staff.closed"), conversationId);
        User staff = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.staff.not.found.email") + email));

        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException(TextBundle.getText("err.chat.conversation.not.found") + conversationId));

        if (SystemConstants.CHAT_TYPE_STAFF_CLOSED.equals(conversation.getType())) {
            return;
        }

        conversation.setType(SystemConstants.CHAT_TYPE_STAFF_CLOSED);
        if (conversation.getStaff() == null) {
            conversation.setStaff(staff);
        }
        conversationRepository.save(conversation);

        Message closeAnnounce = new Message();
        closeAnnounce.setConversation(conversation);
        closeAnnounce.setSender(staff);
        closeAnnounce.setSenderType(SystemConstants.CHAT_SENDER_SYSTEM);
        closeAnnounce.setContent(TextBundle.format("msg.chat.close.session", staff.getFullName()));
        closeAnnounce.setMessageType(SystemConstants.CHAT_MSG_TYPE_TEXT);
        messageRepository.save(closeAnnounce);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ChatMessageDto> getConversationMessages(Long conversationId) {
        Conversation conversation = conversationRepository.findById(conversationId).orElse(null);
        boolean isStaffConversation = conversation != null
                && (SystemConstants.CHAT_TYPE_STAFF.equals(conversation.getType())
                || SystemConstants.CHAT_TYPE_STAFF_CLOSED.equals(conversation.getType()));
        String customerName = (conversation != null && conversation.getUser() != null)
                ? conversation.getUser().getFullName()
                : TextBundle.getText("label.default.customer");

        List<Message> dbMessages = messageRepository.findByConversation_IdOrderByIdAsc(conversationId);

        return dbMessages.stream()
                .filter(m -> !isStaffConversation || !SystemConstants.CHAT_SENDER_AI.equals(m.getSenderType()))
                .map(m -> toChatMessageDto(m, customerName))
                .collect(Collectors.toList());
    }

    private ChatMessageDto toChatMessageDto(Message m, String defaultCustomerName) {
        String senderName = TextBundle.getText("label.chat.ai.name");
        if (SystemConstants.CHAT_SENDER_USER.equals(m.getSenderType())) {
            if (m.getConversation() != null && m.getConversation().getUser() != null) {
                senderName = m.getConversation().getUser().getFullName();
            } else {
                senderName = defaultCustomerName;
            }
        } else if (SystemConstants.CHAT_SENDER_STAFF.equals(m.getSenderType())) {
            senderName = m.getSender() != null
                    ? m.getSender().getFullName()
                    : TextBundle.getText("label.chat.staff.default");
        } else if (SystemConstants.CHAT_SENDER_SYSTEM.equals(m.getSenderType())) {
            senderName = TextBundle.getText("label.chat.system");
        }

        return new ChatMessageDto(
                m.getSenderType(),
                senderName,
                m.getContent(),
                m.getProduct() != null ? m.getProduct().getIdProduct() : null,
                m.getProduct() != null ? m.getProduct().getName() : null,
                m.getProduct() != null ? m.getProduct().getPrice().doubleValue() : null,
                m.getProduct() != null ? SlugUtils.toProductSlug(m.getProduct()) : null,
                m.getProduct() != null ? m.getProduct().getSku() : null,
                m.getProduct() != null ? getProductImageUrl(m.getProduct()) : null,
                m.getCreateDate()
        );
    }

    private boolean isLegacyModeSwitchAnnouncement(Message m) {
        if (!SystemConstants.CHAT_SENDER_AI.equals(m.getSenderType()) || m.getContent() == null) {
            return false;
        }
        String c = m.getContent();
        return c.contains(TextBundle.getText("chat.legacy.switch.staff"))
                || c.contains(TextBundle.getText("chat.legacy.switch.ai"));
    }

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
        if (input == null) {
            return null;
        }
        return input.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#x27;")
                .replace("/", "&#x2F;");
    }

    private String buildAiSessionContext(User user, Product attachedProduct) {
        StringBuilder sb = new StringBuilder();
        sb.append(TextBundle.getText("chat.context.header")).append("\n");
        if (user != null) {
            sb.append(TextBundle.getText("chat.context.logged.in")).append("\n");
            sb.append(TextBundle.format("chat.context.customer.name", user.getFullName())).append("\n");
        } else {
            sb.append(TextBundle.getText("chat.context.guest")).append("\n");
        }

        if (attachedProduct != null) {
            sb.append(TextBundle.format(
                    "chat.context.attached.product",
                    String.valueOf(attachedProduct.getIdProduct()),
                    attachedProduct.getName(),
                    attachedProduct.getSku()
            )).append("\n");
        }
        return sb.toString();
    }

    private SseEmitter createSseEmitter(AtomicBoolean finished) {
        SseEmitter emitter = new SseEmitter(sseTimeoutMs);
        emitter.onCompletion(() -> finished.set(true));
        emitter.onTimeout(() -> {
            finished.set(true);
            emitter.complete();
        });
        emitter.onError(ex -> finished.set(true));
        return emitter;
    }

    private void sendSseEvent(SseEmitter emitter, AtomicBoolean finished, String eventName, Object data) {
        if (finished.get()) {
            return;
        }
        try {
            emitter.send(SseEmitter.event().name(eventName).data(data));
        } catch (IOException | IllegalStateException e) {
            finished.set(true);
            log.debug(TextBundle.getText("log.chat.sse.send.failed"), eventName, e.getMessage());
        }
    }

    private void completeEmitter(SseEmitter emitter, AtomicBoolean finished) {
        if (finished.compareAndSet(false, true)) {
            try {
                emitter.complete();
            } catch (Exception ignored) {
            }
        }
    }

    private record CustomerStreamContext(
            Long conversationId,
            List<ChatMessageDto> history,
            String sessionContext
    ) {}

    private void linkProductIfMentioned(ChatMessageDto dto, String aiResponse) {
        if (aiResponse == null || aiResponse.isBlank()) {
            return;
        }
        String lowerResp = aiResponse.toLowerCase(Locale.ROOT);
        List<Product> allProducts = productRepository.findAll();
        for (Product p : allProducts) {
            if ((p.getStatus() == null || p.getStatus() == SystemConstants.STATUS_ACTIVE)
                    && p.getName() != null
                    && lowerResp.contains(p.getName().toLowerCase(Locale.ROOT))) {
                BigDecimal promoPrice = p.getCalculatedPromotionPrice();
                double displayPrice = promoPrice != null ? promoPrice.doubleValue() : p.getPrice().doubleValue();

                dto.setProductId(p.getIdProduct());
                dto.setProductName(p.getName());
                dto.setProductPrice(displayPrice);
                dto.setProductSlug(SlugUtils.toProductSlug(p));
                dto.setProductSku(p.getSku());
                dto.setProductImage(getProductImageUrl(p));
                return;
            }
        }
    }
}
