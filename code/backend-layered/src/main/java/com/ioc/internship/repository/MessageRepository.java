package com.ioc.internship.repository;

import com.ioc.internship.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {
    
    List<Message> findByConversation_IdOrderByIdAsc(Long conversationId);
}
