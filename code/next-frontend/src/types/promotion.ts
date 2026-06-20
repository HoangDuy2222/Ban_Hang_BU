export interface Promotion {
  idPromotion: number;
  name: string;
  image?: string;
  description?: string;
  promotionValue: number;
  startDate?: string;
  endDate?: string;
  status: number;
  activeProductsCount?: number;
  productIds?: number[];
}

export interface PromotionRequest {
  name: string;
  image?: string;
  description?: string;
  promotionValue: number;
  startDate?: string;
  endDate?: string;
  status: number;
  productIds?: number[];
}

export interface PromotionStats {
  running: number;
  upcoming: number;
  totalUsed: number;
  productsWithPromotion: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}
