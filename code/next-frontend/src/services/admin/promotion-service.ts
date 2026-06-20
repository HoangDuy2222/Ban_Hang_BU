import { axiosClient } from '@/lib/axios';
import { Promotion, PromotionRequest, PaginatedResponse, PromotionStats } from '@/types/promotion';

const API_URL = '/api/v1/admin/promotions';

export const promotionService = {
  getPromotions: async (
    page: number = 0,
    size: number = 10,
    keyword?: string,
    status?: number,
    timeStatus?: string
  ): Promise<PaginatedResponse<Promotion>> => {
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
    });
    
    if (keyword) params.append('keyword', keyword);
    if (status !== undefined) params.append('status', status.toString());
    if (timeStatus) params.append('timeStatus', timeStatus);

    const response = await axiosClient.get(`${API_URL}?${params.toString()}`);
    return response.data;
  },

  getPromotionById: async (id: number): Promise<Promotion> => {
    const response = await axiosClient.get(`${API_URL}/${id}`);
    return response.data;
  },

  createPromotion: async (data: PromotionRequest): Promise<Promotion> => {
    const response = await axiosClient.post(API_URL, data);
    return response.data;
  },

  updatePromotion: async (id: number, data: PromotionRequest): Promise<Promotion> => {
    const response = await axiosClient.put(`${API_URL}/${id}`, data);
    return response.data;
  },

  deletePromotion: async (id: number): Promise<void> => {
    await axiosClient.delete(`${API_URL}/${id}`);
  },

  updatePromotionStatus: async (id: number, status: number): Promise<Promotion> => {
    const response = await axiosClient.patch(`${API_URL}/${id}/status`, null, {
      params: { status }
    });
    return response.data;
  },

  getPromotionStats: async (): Promise<PromotionStats> => {
    const response = await axiosClient.get(`${API_URL}/stats`);
    return response.data;
  },

  getAvailableProducts: async (currentPromotionId?: number): Promise<{ id: number; name: string; sku: string }[]> => {
    const params = currentPromotionId ? { currentPromotionId } : {};
    const response = await axiosClient.get(`${API_URL}/available-products`, { params });
    return response.data;
  }
};
