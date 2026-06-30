package com.ioc.internship.repository;

import com.ioc.internship.entity.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConversationRepository extends JpaRepository<Conversation, Long> {

    @Query("SELECT c FROM Conversation c WHERE c.user.id = :userId AND c.type IN :types ORDER BY c.id DESC")
    List<Conversation> findActiveConversationsByUser(@Param("userId") Long userId, @Param("types") List<String> types);

    default Optional<Conversation> findFirstActiveConversationByUser(Long userId, List<String> types) {
        return findActiveConversationsByUser(userId, types).stream().findFirst();
    }

    List<Conversation> findByType(String type);

    List<Conversation> findByStaff_Id(Long staffId);

    @Query("SELECT c FROM Conversation c WHERE c.type = 'STAFF' AND (c.staff IS NULL OR c.staff.id = :staffId) ORDER BY c.id DESC")
    List<Conversation> findConversationsForStaff(@Param("staffId") Long staffId);

    @Query("SELECT c FROM Conversation c WHERE c.type = 'STAFF' AND c.staff IS NULL ORDER BY c.id DESC")
    List<Conversation> findUnassignedConversations();
    List<Conversation> findAllByOrderByIdDesc();
}
