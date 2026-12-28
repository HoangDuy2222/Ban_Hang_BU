import type { Product } from '@/types/product';

export type NewsBadgeTheme = 'blue' | 'green' | 'orange';

export interface NewsCategory {
  id: number;
  name: string;
  slug: string;
  badgeTheme: string;
}

export interface NewsArticle {
  id: number;
  articleCode: string;
  title: string;
  slug: string;
  summary?: string | null;
  content?: string | null;
  thumbnailUrl?: string | null;
  imageCaption?: string | null;
  medicalNote?: string | null;
  authorName: string;
  authorAvatar?: string | null;
  categoryId?: number | null;
  categoryName: string;
  categorySlug?: string | null;
  categoryBadgeTheme?: string | null;
  tags: string[];
  readingMinutes: number;
  viewCount: number;
  isFeatured: boolean;
  status: number;
  publishedDate?: string | null;
  createDate?: string | null;
  updateDate?: string | null;
  suggestedProductIds?: number[];
  suggestedProducts?: Product[];
  relatedArticles?: NewsArticle[];
}

export interface PaginatedNewsResponse {
  items: NewsArticle[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface NewsHomeResponse {
  featuredMain?: NewsArticle | null;
  featuredSub: NewsArticle[];
  latestArticles: NewsArticle[];
  allArticles: PaginatedNewsResponse;
  mostReadArticles: NewsArticle[];
  categories: NewsCategory[];
}

export interface NewsStats {
  totalArticles: number;
  newArticlesThisMonth: number;
  publishedArticles: number;
  publishedPercentage: number;
  draftArticles: number;
  hiddenArticles: number;
  totalViews: number;
}

export interface NewsArticlePayload {
  title: string;
  summary?: string;
  content: string;
  thumbnailUrl?: string;
  imageCaption?: string;
  medicalNote?: string;
  authorName: string;
  authorAvatar?: string;
  categoryId?: number | null;
  tags?: string[];
  readingMinutes?: number;
  isFeatured?: boolean;
  status?: number;
  suggestedProductIds?: number[];
}

export interface NewsCategoryPayload {
  name: string;
  badgeTheme?: string;
}

export interface TocHeadingItem {
  id: string;
  text: string;
  level: number;
}
