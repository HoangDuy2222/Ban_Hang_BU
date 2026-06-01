import { axiosClient } from '@/lib/axios';

export const fetchProducts = async () => {
  try {
    const response = await axiosClient.get('/api/products');
    return response.data;
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
};
