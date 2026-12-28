package com.ioc.internship.entity;

import com.ioc.internship.common.constants.SystemConstants;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "newsletter_subscribers")
public class NewsletterSubscriber {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_subscriber")
    private Long idSubscriber;

    @Column(name = "email", nullable = false, unique = true, length = 255)
    private String email;

    @Column(name = "status")
    private Integer status = SystemConstants.STATUS_ACTIVE;

    @Column(name = "create_date", updatable = false)
    private LocalDateTime createDate;

    @PrePersist
    protected void onCreate() {
        if (this.createDate == null) {
            this.createDate = LocalDateTime.now();
        }
    }

    public Long getIdSubscriber() {
        return idSubscriber;
    }

    public void setIdSubscriber(Long idSubscriber) {
        this.idSubscriber = idSubscriber;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Integer getStatus() {
        return status;
    }

    public void setStatus(Integer status) {
        this.status = status;
    }

    public LocalDateTime getCreateDate() {
        return createDate;
    }

    public void setCreateDate(LocalDateTime createDate) {
        this.createDate = createDate;
    }
}
