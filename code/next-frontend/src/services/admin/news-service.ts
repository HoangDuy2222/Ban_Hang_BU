import { axiosClient } from '@/lib/axios';
import { ADMIN_NEWS_API } from '@/constants/routes';
import type {
  NewsArticle,
  NewsArticlePayload,
  NewsCategory,
  NewsCategoryPayload,
  NewsStats,
  PaginatedNewsResponse,
} from '@/types/news';
import type { Product } from '@/types/product';

export const adminNewsService = {
  async getStats(): Promise<NewsStats> {
    const res = await axiosClient.get<NewsStats>(ADMIN_NEWS_API.STATS);
    return res.data;
  },

  async getArticles(params: {
    page: number;
    size: number;
    keyword?: string;
    categoryId?: number;
    status?: number;
  }): Promise<PaginatedNewsResponse> {
    const res = await axiosClient.get<PaginatedNewsResponse>(ADMIN_NEWS_API.LIST, {
      params: {
        page: params.page,
        size: params.size,
        keyword: params.keyword?.trim() || undefined,
        categoryId: params.categoryId,
        status: params.status,
      },
    });
    return res.data;
  },

  async getArticleById(id: number): Promise<NewsArticle> {
    const res = await axiosClient.get<NewsArticle>(ADMIN_NEWS_API.DETAIL(id));
    return res.data;
  },

  async createArticle(payload: NewsArticlePayload): Promise<NewsArticle> {
    const res = await axiosClient.post<NewsArticle>(ADMIN_NEWS_API.CREATE, payload);
    return res.data;
  },

  async updateArticle(id: number, payload: NewsArticlePayload): Promise<NewsArticle> {
    const res = await axiosClient.put<NewsArticle>(ADMIN_NEWS_API.UPDATE(id), payload);
    return res.data;
  },

  async updateArticleStatus(id: number, status: number): Promise<NewsArticle> {
    const res = await axiosClient.patch<NewsArticle>(
      ADMIN_NEWS_API.UPDATE_STATUS(id),
      null,
      { params: { status } }
    );
    return res.data;
  },

  async deleteArticle(id: number): Promise<void> {
    await axiosClient.delete(ADMIN_NEWS_API.DELETE(id));
  },

  async getCategories(): Promise<NewsCategory[]> {
    const res = await axiosClient.get<NewsCategory[]>(ADMIN_NEWS_API.CATEGORIES);
    return res.data;
  },

  async createCategory(payload: NewsCategoryPayload): Promise<NewsCategory> {
    const res = await axiosClient.post<NewsCategory>(ADMIN_NEWS_API.CATEGORIES, payload);
    return res.data;
  },

  async getAvailableProducts(): Promise<Product[]> {
    const res = await axiosClient.get<Product[]>(ADMIN_NEWS_API.AVAILABLE_PRODUCTS);
    return res.data;
  },
};
