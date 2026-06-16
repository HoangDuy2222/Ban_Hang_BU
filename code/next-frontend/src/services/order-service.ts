import { axiosClient } from '@/lib/axios';
import { ORDERS_API } from '@/constants/routes';

export interface CheckoutRequest {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  note?: string;
  orderType: string;
  cartItemIds?: number[];
}

export interface OrderDetailDto {
  idOrderDetail: number;
  productId: number;
  productName: string;
  productSku: string;
  productImage: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderDto {
  idOrder: number;
  orderCode: string;
  orderType: string;
  subtotal: number;
  discountPrice: number;
  totalPrice: number;
  status: number; // 1: Pending, 2: Processing, 3: Shipping, 4: Completed, 5: Cancelled
  statusDate: string;
  note: string;
  createDate: string;
  shippingAddress: string;
  receiverName: string;
  receiverPhone: string;
  receiverEmail: string;
  details: OrderDetailDto[];
}

export const orderService = {
  async checkout(request: CheckoutRequest): Promise<OrderDto> {
    const response = await axiosClient.post<OrderDto>(ORDERS_API.CHECKOUT, request);
    return response.data;
  },

  async getOrders(): Promise<OrderDto[]> {
    const response = await axiosClient.get<OrderDto[]>(ORDERS_API.GET);
    return response.data;
  },

  async cancelOrder(id: number): Promise<OrderDto> {
    const response = await axiosClient.put<OrderDto>(ORDERS_API.CANCEL(id));
    return response.data;
  }
};
