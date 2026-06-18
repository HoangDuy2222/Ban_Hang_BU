import { axiosClient } from '@/lib/axios';
import { CART_API } from '@/constants/routes';

export interface CartItemDto {
  idCartItem: number;
  productId: number;
  productName: string;
  productSku: string;
  productImage: string;
  price: number;
  promotionPrice: number;
  quantity: number;
  itemTotal: number;
  isWholesale: boolean;
  productSlug: string;
  productQuantity: number;
}

export interface CartDto {
  idCart: number;
  items: CartItemDto[];
  subTotal: number;
  discountAmount: number;
  totalAmount: number;
}

export const cartService = {
  async getCart(): Promise<CartDto> {
    const response = await axiosClient.get<CartDto>(CART_API.GET);
    return response.data;
  },

  async addToCart(productId: number, quantity: number): Promise<void> {
    await axiosClient.post(CART_API.ADD, { productId, quantity });
  },

  async updateQuantity(cartItemId: number, quantity: number): Promise<void> {
    await axiosClient.put(CART_API.UPDATE_ITEM(cartItemId), { quantity });
  },

  async removeItem(cartItemId: number): Promise<void> {
    await axiosClient.delete(CART_API.REMOVE_ITEM(cartItemId));
  },

  async clearCart(): Promise<void> {
    await axiosClient.delete(CART_API.CLEAR);
  }
};
