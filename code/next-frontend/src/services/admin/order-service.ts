import { axiosClient } from '@/lib/axios';
import { ADMIN_ORDERS_API } from '@/constants/routes';
import { OrderDto } from '@/services/order-service';

export interface AdminOrderOverviewDTO {
  totalOrders: number;
  processingOrders: number;
  totalRevenue: number;
  totalProductsSold: number;
  pendingCount: number;
  confirmedCount: number;
  shippingCount: number;
  completedCount: number;
  cancelledCount: number;
}

export interface GetAdminOrdersParams {
  page?: number;
  pageSize?: number;
  status?: number;
  keyword?: string;
  startDate?: string;
  endDate?: string;
}

export interface PaginatedOrders {
  content: OrderDto[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
}

export const adminOrderService = {
  async getOverview(): Promise<AdminOrderOverviewDTO> {
    const response = await axiosClient.get<AdminOrderOverviewDTO>(ADMIN_ORDERS_API.GET_OVERVIEW);
    return response.data;
  },

  async getOrders(params: GetAdminOrdersParams): Promise<PaginatedOrders> {
    const response = await axiosClient.get<PaginatedOrders>(ADMIN_ORDERS_API.GET, { params });
    return response.data;
  },

  async updateStatus(id: number, status: number): Promise<OrderDto> {
    const response = await axiosClient.put<OrderDto>(ADMIN_ORDERS_API.UPDATE_STATUS(id), null, {
      params: { status }
    });
    return response.data;
  },

  async cancelOrder(id: number): Promise<OrderDto> {
    const response = await axiosClient.put<OrderDto>(ADMIN_ORDERS_API.CANCEL(id));
    return response.data;
  },

  async getOrderById(id: number): Promise<OrderDto> {
    const response = await axiosClient.get<OrderDto>(ADMIN_ORDERS_API.GET_DETAIL(id));
    return response.data;
  }
};
