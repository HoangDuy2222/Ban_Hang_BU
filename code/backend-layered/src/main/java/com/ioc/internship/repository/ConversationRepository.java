package com.ioc.internship.repository;

import com.ioc.internship.entity.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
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

    @Query("SELECT c FROM Conversation c WHERE c.user.id = :userId AND c.type IN :types ORDER BY c.id ASC")
    List<Conversation> findByUserIdAndTypesOrderByIdAsc(@Param("userId") Long userId, @Param("types") List<String> types);

    List<Conversation> findByType(String type);

    List<Conversation> findByTypeInOrderByIdDesc(List<String> types);

    List<Conversation> findByStaff_Id(Long staffId);

    @Query("SELECT c FROM Conversation c WHERE c.type = 'STAFF' AND (c.staff IS NULL OR c.staff.id = :staffId) ORDER BY c.id DESC")
    List<Conversation> findConversationsForStaff(@Param("staffId") Long staffId);

    @Query("SELECT c FROM Conversation c WHERE c.type = 'STAFF' AND c.staff IS NULL ORDER BY c.id DESC")
    List<Conversation> findUnassignedConversations();
    List<Conversation> findAllByOrderByIdDesc();

    @Modifying
    @Query("DELETE FROM Conversation c WHERE c.id IN :ids")
    void deleteByIds(@Param("ids") List<Long> ids);
}
