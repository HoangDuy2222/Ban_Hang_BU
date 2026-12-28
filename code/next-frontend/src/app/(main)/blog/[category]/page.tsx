import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { FileQuestion } from 'lucide-react';
import { APP_TEXT } from '@/constants/text';
import { ROUTES } from '@/constants/routes';
import { newsService } from '@/services/news-service';
import NewsDetailView from '@/components/features/news/news-detail-view';

interface BlogCategoryOrLegacyPageProps {
  params: Promise<{ category: string }>;
}

export async function generateMetadata({
  params,
}: BlogCategoryOrLegacyPageProps): Promise<Metadata> {
  const { category } = await params;
  const article = await newsService.getArticleBySlug(category);
  if (article) {
    return {
      title: `${article.title} | ${APP_TEXT.BRAND_NAME}`,
      description: article.summary || APP_TEXT.NEWS.PAGE_DESC_META,
    };
  }
  return {
    title: APP_TEXT.NEWS.PAGE_TITLE_META,
    description: APP_TEXT.NEWS.PAGE_DESC_META,
  };
}

export default async function BlogCategoryOrLegacyPage({
  params,
}: BlogCategoryOrLegacyPageProps) {
  const { category } = await params;

  // 1. Check if this single segment is a category slug (e.g., /blog/suc-khoe-doi-song)
  const categories = await newsService.getCategories().catch(() => []);
  const matchedCategory = categories.find((c) => c.slug === category);
  if (matchedCategory) {
    redirect(`${ROUTES.BLOG}?categoryId=${matchedCategory.id}`);
  }

  // 2. Fallback: support legacy /blog/{articleSlug} URLs by redirecting to /blog/{categorySlug}/{articleSlug}
  const article = await newsService.getArticleBySlug(category);
  if (article) {
    if (article.categorySlug) {
      redirect(ROUTES.blogDetail(article.slug, article.categorySlug));
    }
    return <NewsDetailView article={article} />;
  }

  return (
    <main className="w-full bg-background py-20 px-4">
      <div className="w-full max-w-[512px] mx-auto bg-surface-container-lowest rounded-2xl border border-outline-variant/50 p-10 text-center shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-primary-fixed text-primary flex items-center justify-center mx-auto mb-4">
          <FileQuestion className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-extrabold text-on-surface mb-2">
          {APP_TEXT.NEWS.NOT_FOUND_TITLE}
        </h1>
        <p className="text-sm text-on-surface-variant mb-6">
          {APP_TEXT.NEWS.NOT_FOUND_DESC}
        </p>
        <Link
          href={ROUTES.BLOG}
          className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-primary text-on-primary font-bold text-sm hover:bg-primary-container transition-colors"
        >
          {APP_TEXT.NEWS.BACK_TO_NEWS}
        </Link>
      </div>
    </main>
  );
}
