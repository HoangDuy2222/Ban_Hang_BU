package com.ioc.internship.service.impl;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.dto.ChatMessageDto;
import com.ioc.internship.service.ChatSessionManager;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;

@Service
@EnableScheduling
public class RedisChatSessionManager implements ChatSessionManager {

    private static final Logger log = LoggerFactory.getLogger(RedisChatSessionManager.class);
    private static final String REDIS_PREFIX = "chat:guest:";
    private static final long TTL_MINUTES = 30;

    @Autowired(required = false)
    private StringRedisTemplate redisTemplate;

    private final ObjectMapper objectMapper;
    private boolean isRedisHealthy = true;

    // In-memory cache fallback
    private final Map<String, InMemorySession> memoryCache = new ConcurrentHashMap<>();

    private static class InMemorySession {
        private final List<ChatMessageDto> messages;
        private long expiryTime;

        public InMemorySession(List<ChatMessageDto> messages, long expiryTime) {
            this.messages = new ArrayList<>(messages);
            this.expiryTime = expiryTime;
        }

        public List<ChatMessageDto> getMessages() {
            return messages;
        }

        public long getExpiryTime() {
            return expiryTime;
        }

        public void setExpiryTime(long expiryTime) {
            this.expiryTime = expiryTime;
        }
    }

    public RedisChatSessionManager() {
        this.objectMapper = new ObjectMapper();
        this.objectMapper.registerModule(new JavaTimeModule());
    }

    @Override
    public void saveSession(String sessionId, List<ChatMessageDto> messages) {
        String key = REDIS_PREFIX + sessionId;
        if (isRedisHealthy && redisTemplate != null) {
            try {
                String json = objectMapper.writeValueAsString(messages);
                redisTemplate.opsForValue().set(key, json, TTL_MINUTES, TimeUnit.MINUTES);
                return;
            } catch (Exception e) {
                log.warn(TextBundle.getText("log.redis.error.fallback"), e.getMessage());
                isRedisHealthy = false;
            }
        }
        
        // Memory fallback
        long expiry = System.currentTimeMillis() + TimeUnit.MINUTES.toMillis(TTL_MINUTES);
        memoryCache.put(sessionId, new InMemorySession(messages, expiry));
    }

    @Override
    public List<ChatMessageDto> getSession(String sessionId) {
        String key = REDIS_PREFIX + sessionId;
        if (isRedisHealthy && redisTemplate != null) {
            try {
                String json = redisTemplate.opsForValue().get(key);
                if (json != null) {
                    // Touch TTL on read
                    redisTemplate.expire(key, TTL_MINUTES, TimeUnit.MINUTES);
                    return objectMapper.readValue(json, new TypeReference<List<ChatMessageDto>>() {});
                }
                return new ArrayList<>();
            } catch (Exception e) {
                log.warn(TextBundle.getText("log.redis.get.error.fallback"), e.getMessage());
                isRedisHealthy = false;
            }
        }

        // Memory fallback
        InMemorySession session = memoryCache.get(sessionId);
        if (session != null) {
            if (System.currentTimeMillis() > session.getExpiryTime()) {
                memoryCache.remove(sessionId);
                return new ArrayList<>();
            }
            // Touch TTL on memory read
            session.setExpiryTime(System.currentTimeMillis() + TimeUnit.MINUTES.toMillis(TTL_MINUTES));
            return session.getMessages();
        }
        return new ArrayList<>();
    }

    @Override
    public void clearSession(String sessionId) {
        String key = REDIS_PREFIX + sessionId;
        if (isRedisHealthy && redisTemplate != null) {
            try {
                redisTemplate.delete(key);
                return;
            } catch (Exception e) {
                log.warn(TextBundle.getText("log.redis.clear.error"), e.getMessage());
                isRedisHealthy = false;
            }
        }

        memoryCache.remove(sessionId);
    }

    // Schedule cleanup for in-memory cache every 5 minutes to avoid memory leak
    @Scheduled(fixedRate = 300000)
    public void cleanExpiredMemorySessions() {
        long now = System.currentTimeMillis();
        int removedCount = 0;
        for (Map.Entry<String, InMemorySession> entry : memoryCache.entrySet()) {
            if (now > entry.getValue().getExpiryTime()) {
                memoryCache.remove(entry.getKey());
                removedCount++;
            }
        }
        if (removedCount > 0) {
            log.info(TextBundle.getText("log.redis.clean.sessions"), removedCount);
        }

        // Periodically try to check if Redis is back up
        if (!isRedisHealthy && redisTemplate != null) {
            try {
                redisTemplate.getConnectionFactory().getConnection().ping();
                isRedisHealthy = true;
                log.info(TextBundle.getText("log.redis.reconnected"));
            } catch (Exception ignored) {
                // Redis is still down
            }
        }
    }
}
