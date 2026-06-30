export interface Category {
  id: number;
  name: string;
  slug: string;
  image?: string;
  description?: string;
  parentId?: number;
  productCount?: number;
}

export interface PriceTier {
  priceType: string;
  sellingPrice: number;
  minQuantity: number;
  maxQuantity?: number | null;
}

export interface Review {
  idReview: number;
  authorName: string;
  star: number;
  comment: string;
  createdDate: string;
  isVerified?: boolean;
  adminResponse?: string;
  responseDate?: string;
  userId?: number;
  orderDetailId?: number;
  isEditable?: boolean;
}

export interface Unit {
  id: number;
  name: string;
  isUsed?: boolean;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  sku: string;
  categoryId: number;
  categoryName: string;
  brand?: string;
  price: number;
  promotionPrice?: number | null;
  quantity: number;
  unit?: string;
  star: number;
  reviewCount: number;
  imageUrl: string;
  imageUrls?: string[];
  videoUrl?: string;
  status: number;
  featured?: boolean;
  flashSale?: boolean;
  hotDeal?: boolean;
  wholesale?: boolean;
  soldPercent?: number;
  priceTiers?: PriceTier[];
  
  // New detail fields
  origin?: string;
  unitId?: number;
  unitName?: string;
  description?: string;
  detail?: string;
  reviews?: Review[];
  ratingBreakdown?: Record<number, number>;
  relatedProducts?: Product[];
  promotions?: import('./promotion').Promotion[];
}


export interface HomeBanner {
  tag: string;
  title: string;
}

export interface FeaturedHomeResponse {
  banner: HomeBanner;
  flashSaleEndsAt: string;
  categories: Category[];
  flashSale: Product[];
  hotDeals: Product[];
  wholesale: Product[];
  products: Product[];
  totalProducts: number;
}

export interface ProductsPageResponse {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
