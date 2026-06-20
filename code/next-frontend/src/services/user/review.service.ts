import { axiosClient } from '@/lib/axios';
import { USER_REVIEWS_API } from '@/constants/routes';
import { ReviewDTO, PaginatedReviews } from '../admin/review-service';

export interface CreateReviewRequestDTO {
  idOrderDetail: number;
  star: number;
  comment: string;
}

export const userReviewService = {
  async getUserReviews(page: number = 0, size: number = 10): Promise<PaginatedReviews> {
    const response = await axiosClient.get<PaginatedReviews>(USER_REVIEWS_API.GET_USER_REVIEWS, {
      params: { page, size }
    });
    return response.data;
  },

  async createReview(data: CreateReviewRequestDTO): Promise<ReviewDTO> {
    const response = await axiosClient.post<ReviewDTO>(USER_REVIEWS_API.CREATE, data);
    return response.data;
  },

  async updateReview(id: number, data: CreateReviewRequestDTO): Promise<ReviewDTO> {
    const response = await axiosClient.put<ReviewDTO>(USER_REVIEWS_API.UPDATE(id), data);
    return response.data;
  }
};
