import { axiosClient } from '@/lib/axios';

export interface InventoryOverview {
  totalUniqueProducts: number;
  totalStockUnits: number;
  lowStockCount: number;
  outOfStockCount: number;
}

export interface InventoryProduct {
  productId: number;
  name: string;
  sku: string;
  stockQuantity: number;
  soldQuantity: number;
  lastUpdated: string;
}

export interface RecentTransaction {
  id: number;
  productName: string;
  transactionDate: string;
  totalValue: number;
  quantity: number;
  importerName?: string;
  orderCode?: string;
}

export interface ImportStockRequest {
  productId: number;
  quantity: number;
  importPrice: number;
  note?: string;
}

export const inventoryService = {
  getOverviewStats: async (): Promise<InventoryOverview> => {
    const response = await axiosClient.get('/api/v1/admin/inventory/overview');
    return response.data;
  },

  getProducts: async (
    page: number = 1,
    pageSize: number = 10,
    keyword?: string,
    sortBy?: string
  ): Promise<{ content: InventoryProduct[]; totalElements: number; totalPages: number }> => {
    const params: Record<string, string | number> = { page, pageSize };
    if (keyword) params.keyword = keyword;
    if (sortBy && sortBy !== 'default') params.sortBy = sortBy;
    
    const response = await axiosClient.get('/api/v1/admin/inventory/products', { params });
    return response.data;
  },

  getRecentImports: async (
    page: number = 1,
    pageSize: number = 10
  ): Promise<{ content: RecentTransaction[]; totalElements: number; totalPages: number }> => {
    const response = await axiosClient.get('/api/v1/admin/inventory/recent-imports', { params: { page, pageSize } });
    return response.data;
  },

  getRecentExports: async (
    page: number = 1,
    pageSize: number = 10
  ): Promise<{ content: RecentTransaction[]; totalElements: number; totalPages: number }> => {
    const response = await axiosClient.get('/api/v1/admin/inventory/recent-exports', { params: { page, pageSize } });
    return response.data;
  },

  addStock: async (data: ImportStockRequest): Promise<void> => {
    await axiosClient.post('/api/v1/admin/inventory/import', data);
  }
};
