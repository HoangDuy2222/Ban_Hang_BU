package com.ioc.internship.controller;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.dto.CreateReviewRequestDTO;
import com.ioc.internship.dto.ReviewDTO;
import com.ioc.internship.security.CustomUserDetails;
import com.ioc.internship.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping(SystemConstants.API_REVIEWS_BASE)
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ReviewDTO> createReview(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody CreateReviewRequestDTO requestDTO) {
        return ResponseEntity.ok(reviewService.createReview(userDetails.getUser().getId(), requestDTO));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ReviewDTO> updateReview(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody CreateReviewRequestDTO requestDTO) {
        return ResponseEntity.ok(reviewService.updateReview(userDetails.getUser().getId(), id, requestDTO));
    }

    @GetMapping("/user")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<Page<ReviewDTO>> getUserReviews(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(defaultValue = SystemConstants.DEFAULT_PAGE_ZERO_STR) int page,
            @RequestParam(defaultValue = SystemConstants.DEFAULT_PAGE_SIZE_STR) int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(SystemConstants.SORT_FIELD_CREATED_DATE).descending());
        return ResponseEntity.ok(reviewService.getUserReviews(userDetails.getUser().getId(), pageable));
    }
}
