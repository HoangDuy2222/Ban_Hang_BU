package com.ioc.internship.controller;

import com.ioc.internship.common.constants.SystemConstants;
import com.ioc.internship.dto.ReviewAdminResponseDTO;
import com.ioc.internship.dto.ReviewDTO;
import com.ioc.internship.dto.ReviewStatsDTO;
import com.ioc.internship.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping(SystemConstants.API_ADMIN_REVIEWS_BASE)
public class AdminReviewController {

    @Autowired
    private ReviewService reviewService;

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<ReviewStatsDTO> getReviewStats() {
        return ResponseEntity.ok(reviewService.getReviewStats());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<Page<ReviewDTO>> getAllReviews(
            @RequestParam(required = false) Integer status,
            @RequestParam(defaultValue = SystemConstants.DEFAULT_PAGE_ZERO_STR) int page,
            @RequestParam(defaultValue = SystemConstants.DEFAULT_PAGE_SIZE_STR) int size,
            @RequestParam(defaultValue = SystemConstants.SORT_FIELD_CREATED_DATE) String sortBy,
            @RequestParam(defaultValue = SystemConstants.SORT_DIR_DESC) String direction) {

        Sort sort = direction.equalsIgnoreCase(SystemConstants.SORT_DIR_DESC)
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        return ResponseEntity.ok(reviewService.getAllReviews(status, pageable));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<ReviewDTO> getReviewDetail(@PathVariable Long id) {
        return ResponseEntity.ok(reviewService.getReviewDetail(id));
    }

    @PutMapping("/{id}/respond")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<ReviewDTO> respondToReview(
            @PathVariable Long id,
            @Valid @RequestBody ReviewAdminResponseDTO responseDTO) {
        return ResponseEntity.ok(reviewService.respondToReview(id, responseDTO));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<Void> deleteReview(@PathVariable Long id) {
        reviewService.deleteReview(id);
        return ResponseEntity.noContent().build();
    }
}
