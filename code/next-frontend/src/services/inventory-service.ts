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
  sellingPrice?: number;
  note?: string;
}

export interface BulkImportItem {
  productId: number;
  quantity: number;
  importPrice: number;
  sellingPrice?: number;
  note?: string;
}

export interface BulkImportRequest {
  note?: string;
  items: BulkImportItem[];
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
    const { sellingPrice, ...stockData } = data;
    await axiosClient.post('/api/v1/admin/inventory/import', stockData);
    if (sellingPrice && sellingPrice > 0) {
      await axiosClient.patch(`/api/v1/products/${data.productId}/selling-price`, { sellingPrice });
    }
  },

  addStockBulk: async (data: BulkImportRequest): Promise<void> => {
    await axiosClient.post('/api/v1/admin/inventory/import-bulk', data);
  },

  getReceiptDetails: async (id: number): Promise<any> => {
    const response = await axiosClient.get(`/api/v1/admin/inventory/receipts/${id}`);
    return response.data;
  },

  getReceiptsReport: async (startDate: string, endDate: string): Promise<any[]> => {
    const response = await axiosClient.get('/api/v1/admin/inventory/export/receipts', {
      params: { startDate, endDate }
    });
    return response.data;
  },

  getExportsReport: async (startDate: string, endDate: string): Promise<any[]> => {
    const response = await axiosClient.get('/api/v1/admin/inventory/export/exports', {
      params: { startDate, endDate }
    });
    return response.data;
  }
};
