package com.ioc.internship.service.impl;

import com.ioc.internship.common.text.TextBundle;
import com.ioc.internship.dto.CreateReviewRequestDTO;
import com.ioc.internship.dto.ReviewAdminResponseDTO;
import com.ioc.internship.dto.ReviewDTO;
import com.ioc.internship.entity.Order;
import com.ioc.internship.entity.OrderDetail;
import com.ioc.internship.entity.Review;
import com.ioc.internship.entity.User;
import com.ioc.internship.repository.OrderDetailRepository;
import com.ioc.internship.repository.ReviewRepository;
import com.ioc.internship.repository.UserRepository;
import com.ioc.internship.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@Transactional
public class ReviewServiceImpl implements ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private OrderDetailRepository orderDetailRepository;

    @Autowired
    private UserRepository userRepository;

    @Override
    public ReviewDTO createReview(Long userId, CreateReviewRequestDTO requestDTO) {
        OrderDetail orderDetail = orderDetailRepository.findById(requestDTO.getIdOrderDetail())
                .orElseThrow(() -> new IllegalArgumentException(TextBundle.getText("err.order.detail.not.found")));

        Order order = orderDetail.getOrder();
        if (order.getStatus() != 4) { // Assuming 4 is Completed
            throw new IllegalArgumentException(TextBundle.getText("err.order.not.completed"));
        }

        if (order.getStatusDate() != null && order.getStatusDate().plusDays(7).isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException(TextBundle.getText("err.review.timeout"));
        }

        if (reviewRepository.existsByOrderDetail_IdOrderDetail(orderDetail.getIdOrderDetail())) {
            throw new IllegalArgumentException(TextBundle.getText("err.review.exists"));
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException(TextBundle.getText("err.user.not.found.general")));

        Review review = new Review();
        review.setOrderDetail(orderDetail);
        review.setUser(user);
        review.setStar(requestDTO.getStar());
        review.setComment(requestDTO.getComment());
        review.setStatus(1); // 1: Chưa phản hồi

        Review savedReview = reviewRepository.save(review);
        return mapToDTO(savedReview);
    }

    @Override
    public ReviewDTO updateReview(Long userId, Long reviewId, CreateReviewRequestDTO requestDTO) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException(TextBundle.getText("err.review.not.found")));

        if (!review.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException(TextBundle.getText("err.review.unauthorized"));
        }

        Order order = review.getOrderDetail().getOrder();
        if (order.getStatusDate() != null && order.getStatusDate().plusDays(7).isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException(TextBundle.getText("err.review.update.timeout"));
        }

        review.setStar(requestDTO.getStar());
        review.setComment(requestDTO.getComment());
        review.setLastModifiedDate(LocalDateTime.now());

        if (review.getStatus() == 2) { // 2: Đã phản hồi
            review.setStatus(3); // 3: Khách sửa sau phản hồi
        }

        Review savedReview = reviewRepository.save(review);
        return mapToDTO(savedReview);
    }

    @Override
    public Page<ReviewDTO> getUserReviews(Long userId, Pageable pageable) {
        return reviewRepository.findByUser_IdOrderByCreatedDateDesc(userId, pageable)
                .map(this::mapToDTO);
    }

    @Override
    public com.ioc.internship.dto.ReviewStatsDTO getReviewStats() {
        java.util.List<Object[]> rows = reviewRepository.getReviewStatsByStatus();
        com.ioc.internship.dto.ReviewStatsDTO stats = new com.ioc.internship.dto.ReviewStatsDTO();
        long total = 0;
        for (Object[] row : rows) {
            Integer status = (Integer) row[0];
            Long count = ((Number) row[1]).longValue();
            total += count;
            if (status != null) {
                if (status == 1) stats.setUnresponded(count);
                else if (status == 2) stats.setResponded(count);
                else if (status == 3) stats.setModified(count);
            }
        }
        stats.setTotalReviews(total);
        return stats;
    }

    @Override
    public Page<ReviewDTO> getAllReviews(Integer status, Pageable pageable) {
        if (status != null && status > 0) {
            return reviewRepository.findByStatus(status, pageable)
                    .map(this::mapToDTO);
        }
        return reviewRepository.findAll(pageable)
                .map(this::mapToDTO);
    }

    @Override
    public ReviewDTO getReviewDetail(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException(TextBundle.getText("err.review.not.found")));
        return mapToDTO(review);
    }

    @Override
    public ReviewDTO respondToReview(Long reviewId, ReviewAdminResponseDTO responseDTO) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException(TextBundle.getText("err.review.not.found")));

        review.setAdminResponse(responseDTO.getAdminResponse());
        review.setResponseDate(LocalDateTime.now());
        review.setStatus(2); // 2: Đã phản hồi

        Review savedReview = reviewRepository.save(review);
        return mapToDTO(savedReview);
    }

    @Override
    public void deleteReview(Long reviewId) {
        if (!reviewRepository.existsById(reviewId)) {
            throw new IllegalArgumentException(TextBundle.getText("err.review.not.found"));
        }
        reviewRepository.deleteById(reviewId);
    }

    private ReviewDTO mapToDTO(Review review) {
        ReviewDTO dto = new ReviewDTO();
        dto.setIdReview(review.getIdReview());
        if (review.getUser() != null) {
            dto.setAuthorName(review.getUser().getFullName());
        }
        dto.setStar(review.getStar());
        dto.setComment(review.getComment());
        dto.setCreatedDate(review.getCreatedDate() != null ? review.getCreatedDate().toString() : null);
        dto.setIsVerified(true); // assuming true for all for now

        dto.setAdminResponse(review.getAdminResponse());
        dto.setStatus(review.getStatus());
        dto.setResponseDate(review.getResponseDate() != null ? review.getResponseDate().toString() : null);
        dto.setLastModifiedDate(review.getLastModifiedDate() != null ? review.getLastModifiedDate().toString() : null);

        if (review.getOrderDetail() != null && review.getOrderDetail().getProduct() != null) {
            dto.setProductId(review.getOrderDetail().getProduct().getIdProduct());
            dto.setProductName(review.getOrderDetail().getProduct().getName());
            dto.setProductSku(review.getOrderDetail().getProduct().getSku());
            if (review.getOrderDetail().getOrder() != null) {
                dto.setOrderId(review.getOrderDetail().getOrder().getIdOrder());
            }
            if (review.getOrderDetail().getProduct().getImages() != null && !review.getOrderDetail().getProduct().getImages().isEmpty()) {
                dto.setProductImage(review.getOrderDetail().getProduct().getImages().get(0).getUrlImage());
            }
        }
        return dto;
    }
}
