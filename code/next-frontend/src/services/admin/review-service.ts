import { axiosClient } from '@/lib/axios';
import { ADMIN_REVIEWS_API } from '@/constants/routes';

export interface ReviewAdminResponseDTO {
  adminResponse: string;
}

export interface ReviewStatsDTO {
  totalReviews: number;
  unresponded: number;
  responded: number;
  modified: number;
}

export interface ReviewDTO {
  idReview: number;
  authorName: string;
  star: number;
  comment: string;
  createdDate: string;
  isVerified: boolean;
  adminResponse?: string;
  status?: number; // 1: Chưa phản hồi, 2: Đã phản hồi, 3: Khách sửa sau phản hồi
  responseDate?: string;
  lastModifiedDate?: string;
  productId?: number;
  productName?: string;
  productSku?: string;
  productImage?: string;
  orderId?: number;
}

export interface PaginatedReviews {
  content: ReviewDTO[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
}

export interface GetAdminReviewsParams {
  status?: number;
  page?: number;
  size?: number;
  sortBy?: string;
  direction?: string;
}

export const adminReviewService = {
  async getReviewStats(): Promise<ReviewStatsDTO> {
    const response = await axiosClient.get<ReviewStatsDTO>(`${ADMIN_REVIEWS_API.GET}/stats`);
    return response.data;
  },

  async getReviews(params: GetAdminReviewsParams): Promise<PaginatedReviews> {
    const response = await axiosClient.get<PaginatedReviews>(ADMIN_REVIEWS_API.GET, { params });
    return response.data;
  },

  async getReviewDetail(id: number): Promise<ReviewDTO> {
    const response = await axiosClient.get<ReviewDTO>(ADMIN_REVIEWS_API.GET_DETAIL(id));
    return response.data;
  },

  async respondToReview(id: number, data: ReviewAdminResponseDTO): Promise<ReviewDTO> {
    const response = await axiosClient.put<ReviewDTO>(ADMIN_REVIEWS_API.RESPOND(id), data);
    return response.data;
  },

  async deleteReview(id: number): Promise<void> {
    await axiosClient.delete(ADMIN_REVIEWS_API.DELETE(id));
  }
};
