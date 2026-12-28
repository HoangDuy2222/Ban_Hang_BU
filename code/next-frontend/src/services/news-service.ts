import { axiosClient } from '@/lib/axios';
import { NEWS_API } from '@/constants/routes';
import { NEWS_PAGINATION } from '@/constants/news';
import type {
  NewsArticle,
  NewsCategory,
  NewsHomeResponse,
  PaginatedNewsResponse,
} from '@/types/news';

const getBaseUrl = (): string => {
  if (typeof window !== 'undefined') {
    return '';
  }
  return process.env.NEXT_PUBLIC_API_URL || process.env.BACKEND_URL || '';
};

async function parseJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

interface RawNewsHomePayload {
  featuredMain?: NewsArticle | null;
  featuredSub?: NewsArticle[];
  latestArticles?: NewsArticle[] | PaginatedNewsResponse;
  allArticles?: PaginatedNewsResponse;
  mostReadArticles?: NewsArticle[];
  categories?: NewsCategory[];
}

const EMPTY_PAGINATED_NEWS: PaginatedNewsResponse = {
  items: [],
  page: 0,
  size: NEWS_PAGINATION.ALL_ARTICLES_PAGE_SIZE,
  totalItems: 0,
  totalPages: 0,
};

export const newsService = {
  async getNewsHome(params?: {
    page?: number;
    size?: number;
    categoryId?: number | null;
    keyword?: string;
  }): Promise<NewsHomeResponse> {
    const search = new URLSearchParams();
    search.set('page', String(params?.page ?? 0));
    search.set('size', String(params?.size ?? NEWS_PAGINATION.ALL_ARTICLES_PAGE_SIZE));
    if (params?.categoryId) {
      search.set('categoryId', String(params.categoryId));
    }
    if (params?.keyword && params.keyword.trim()) {
      search.set('keyword', params.keyword.trim());
    }
    const res = await fetch(`${getBaseUrl()}${NEWS_API.HOME}?${search.toString()}`, {
      cache: 'no-store',
    });
    const raw = await parseJson<RawNewsHomePayload>(res);

    if (Array.isArray(raw.latestArticles)) {
      return {
        featuredMain: raw.featuredMain ?? null,
        featuredSub: raw.featuredSub ?? [],
        latestArticles: raw.latestArticles,
        allArticles: raw.allArticles ?? EMPTY_PAGINATED_NEWS,
        mostReadArticles: raw.mostReadArticles ?? [],
        categories: raw.categories ?? [],
      };
    }

    // Fallback compatibility when backend has not been restarted yet
    const legacyPaginated = raw.allArticles ?? raw.latestArticles ?? EMPTY_PAGINATED_NEWS;
    const topTenRes = await this.getPublishedArticles({
      page: 0,
      size: NEWS_PAGINATION.LATEST_MAX_COUNT,
    }).catch(() => EMPTY_PAGINATED_NEWS);

    return {
      featuredMain: raw.featuredMain ?? null,
      featuredSub: raw.featuredSub ?? [],
      latestArticles: Array.isArray(topTenRes.items) ? topTenRes.items : [],
      allArticles: legacyPaginated,
      mostReadArticles: raw.mostReadArticles ?? [],
      categories: raw.categories ?? [],
    };
  },

  async getPublishedArticles(params?: {
    page?: number;
    size?: number;
    categoryId?: number | null;
    keyword?: string;
  }): Promise<PaginatedNewsResponse> {
    const search = new URLSearchParams();
    search.set('page', String(params?.page ?? 0));
    search.set('size', String(params?.size ?? NEWS_PAGINATION.ALL_ARTICLES_PAGE_SIZE));
    if (params?.categoryId) {
      search.set('categoryId', String(params.categoryId));
    }
    if (params?.keyword && params.keyword.trim()) {
      search.set('keyword', params.keyword.trim());
    }
    const res = await fetch(`${getBaseUrl()}${NEWS_API.LIST}?${search.toString()}`, {
      cache: 'no-store',
    });
    return parseJson<PaginatedNewsResponse>(res);
  },

  async getCategories(): Promise<NewsCategory[]> {
    const res = await fetch(`${getBaseUrl()}${NEWS_API.CATEGORIES}`, {
      cache: 'no-store',
    });
    return parseJson<NewsCategory[]>(res);
  },

  async getArticleBySlug(slug: string): Promise<NewsArticle | null> {
    const res = await fetch(`${getBaseUrl()}${NEWS_API.DETAIL(slug)}`, {
      cache: 'no-store',
    });
    if (!res.ok) {
      return null;
    }
    return parseJson<NewsArticle>(res).catch(() => null);
  },

  async subscribeNewsletter(email: string): Promise<{ success: boolean; message: string }> {
    const res = await axiosClient.post<{ success: boolean; message: string }>(
      NEWS_API.NEWSLETTER,
      { email }
    );
    return res.data;
  },
};
