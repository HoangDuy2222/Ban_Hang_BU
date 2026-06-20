package com.ioc.internship.dto;

public class ReviewStatsDTO {
    private long totalReviews;
    private long unresponded;
    private long responded;
    private long modified;

    public long getTotalReviews() {
        return totalReviews;
    }

    public void setTotalReviews(long totalReviews) {
        this.totalReviews = totalReviews;
    }

    public long getUnresponded() {
        return unresponded;
    }

    public void setUnresponded(long unresponded) {
        this.unresponded = unresponded;
    }

    public long getResponded() {
        return responded;
    }

    public void setResponded(long responded) {
        this.responded = responded;
    }

    public long getModified() {
        return modified;
    }

    public void setModified(long modified) {
        this.modified = modified;
    }
}
