package com.ioc.internship.service;

import com.ioc.internship.dto.CreateReviewRequestDTO;
import com.ioc.internship.dto.ReviewAdminResponseDTO;
import com.ioc.internship.dto.ReviewDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ReviewService {
    ReviewDTO createReview(Long userId, CreateReviewRequestDTO requestDTO);
    ReviewDTO updateReview(Long userId, Long reviewId, CreateReviewRequestDTO requestDTO);
    Page<ReviewDTO> getUserReviews(Long userId, Pageable pageable);

    Page<ReviewDTO> getAllReviews(Integer status, Pageable pageable);
    com.ioc.internship.dto.ReviewStatsDTO getReviewStats();
    ReviewDTO getReviewDetail(Long reviewId);
    ReviewDTO respondToReview(Long reviewId, ReviewAdminResponseDTO responseDTO);
    void deleteReview(Long reviewId);
}
