package com.ioc.internship.repository;

import com.ioc.internship.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {
    
    List<Message> findByConversation_IdOrderByIdAsc(Long conversationId);

    List<Message> findByConversation_IdInOrderByIdAsc(List<Long> conversationIds);

    @Modifying
    @Query("DELETE FROM Message m WHERE m.conversation.id = :conversationId")
    void deleteByConversationId(@Param("conversationId") Long conversationId);

    @Modifying
    @Query("DELETE FROM Message m WHERE m.conversation.id IN :conversationIds")
    void deleteByConversationIds(@Param("conversationIds") List<Long> conversationIds);
}
