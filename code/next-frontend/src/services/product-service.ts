import type { Category, FeaturedHomeResponse, ProductsPageResponse, Product } from '@/types/product';
import { axiosClient } from '@/lib/axios';

async function parseJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

interface ReviewResponse {
  idReview?: string | number;
  authorName?: string;
  star?: number;
  comment?: string;
  createdDate?: string;
  isVerified?: boolean;
}

const getBaseUrl = () => {
  if (typeof window !== 'undefined') return ''; // Browser uses relative (proxied via next.config.js)
  return process.env.NEXT_PUBLIC_API_URL || process.env.BACKEND_URL;
};


export const productService = {
  async getFeaturedHome(): Promise<FeaturedHomeResponse> {
    const res = await fetch(`${getBaseUrl()}/api/v1/products/featured`, { cache: 'no-store' });
    return parseJson<FeaturedHomeResponse>(res);
  },

  async getCategories(): Promise<Category[]> {
    const res = await fetch(`${getBaseUrl()}/api/v1/categories`, { cache: 'no-store' });
    const data = await parseJson<{ items: Category[] }>(res);
    return data.items;
  },

  async createCategory(data: { name: string; parentId?: number | null; image?: string; description?: string }): Promise<Category> {
    const res = await axiosClient.post<Category>('/api/v1/categories', data);
    return res.data;
  },

  async updateCategory(id: number | string, data: { name: string; parentId?: number | null; image?: string; description?: string }): Promise<Category> {
    const res = await axiosClient.put<Category>(`/api/v1/categories/${id}`, data);
    return res.data;
  },

  async deleteCategory(id: number | string): Promise<void> {
    await axiosClient.delete(`/api/v1/categories/${id}`);
  },

  async getBrands(): Promise<string[]> {
    const res = await fetch(`${getBaseUrl()}/api/v1/products/brands`, { cache: 'no-store' });
    return parseJson<string[]>(res);
  },

  async getOrigins(): Promise<string[]> {
    const res = await fetch(`${getBaseUrl()}/api/v1/products/origins`, { cache: 'no-store' });
    return parseJson<string[]>(res);
  },

  async getUnits(): Promise<import('@/types/product').Unit[]> {
    const res = await fetch(`${getBaseUrl()}/api/v1/products/units`, { cache: 'no-store' });
    return parseJson<import('@/types/product').Unit[]>(res);
  },

  async createUnit(name: string): Promise<import('@/types/product').Unit> {
    const res = await fetch(`${getBaseUrl()}/api/v1/products/units`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name }),
    });
    return parseJson<import('@/types/product').Unit>(res);
  },

  async deleteUnit(id: number): Promise<void> {
    const res = await fetch(`${getBaseUrl()}/api/v1/products/units/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Lỗi khi xóa đơn vị tính');
    }
  },

  async getProducts(params?: {
    page?: number;
    pageSize?: number;
    keyword?: string | null;
    categoryId?: number | null;
    brands?: string[] | null;
    origins?: string[] | null;
    minPrice?: number | null;
    maxPrice?: number | null;
    sortBy?: string | null;
  }): Promise<ProductsPageResponse> {
    const search = new URLSearchParams();
    if (params?.page) search.set('page', String(params.page));
    if (params?.pageSize) search.set('pageSize', String(params.pageSize));
    if (params?.keyword) search.set('keyword', params.keyword);
    if (params?.categoryId) search.set('categoryId', String(params.categoryId));
    if (params?.brands && params.brands.length > 0) {
      params.brands.forEach(b => search.append('brands', b));
    }
    if (params?.origins && params.origins.length > 0) {
      params.origins.forEach(o => search.append('origins', o));
    }
    if (params?.minPrice) search.set('minPrice', String(params.minPrice));
    if (params?.maxPrice) search.set('maxPrice', String(params.maxPrice));
    if (params?.sortBy) search.set('sortBy', params.sortBy);

    const qs = search.toString();
    const res = await fetch(`${getBaseUrl()}/api/v1/products${qs ? `?${qs}` : ''}`, { cache: 'no-store' });
    return parseJson<ProductsPageResponse>(res);
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    const sanitizedSlug = slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    const res = await fetch(`${getBaseUrl()}/api/v1/products/${encodeURIComponent(sanitizedSlug)}`, { cache: 'no-store' });
    if (res.status === 404) return null;
    return parseJson<Product>(res).catch(() => null);
  },

  async createProduct(data: FormData | Record<string, unknown>): Promise<Product> {
    const res = await axiosClient.post<Product>('/api/v1/products', data);
    return res.data;
  },

  async updateProduct(id: number | string, data: FormData | Record<string, unknown>): Promise<Product> {
    const res = await axiosClient.put<Product>(`/api/v1/products/${id}`, data);
    return res.data;
  },

  async deleteProduct(id: number | string): Promise<void> {

    await axiosClient.delete(`/api/v1/products/${id}`);
  },

  async uploadImage(file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append('file', file);

    // Hit the backend directly instead of using the Next.js proxy (which returns 400 
    // due to multipart boundary stripping).
    const backendUrl = process.env.NEXT_PUBLIC_API_URL;
    const res = await fetch(`${backendUrl}/api/v1/upload/image`, {
      method: 'POST',
      body: formData,
      credentials: 'include',
    });

    if (!res.ok) {
      throw new Error(`Upload failed with status ${res.status}`);
    }

    return await res.json();
  },
};
