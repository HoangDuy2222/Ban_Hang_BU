'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { TrendingUp } from 'lucide-react';
import { APP_TEXT } from '@/constants/text';
import { ASSETS } from '@/constants/assets';
import { ROUTES } from '@/constants/routes';
import { formatTwoDigitRank, formatViewCount } from '@/utils/news-utils';
import type { NewsArticle } from '@/types/news';

interface NewsSidebarProps {
  mostReadArticles: NewsArticle[];
}

export default function NewsSidebar({ mostReadArticles }: NewsSidebarProps) {
  return (
    <aside className="space-y-6">
      {/* Most Read Widget */}
      <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/50 p-6 shadow-sm">
        <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-outline-variant/40">
          <TrendingUp className="w-5 h-5 text-secondary-container shrink-0" />
          <h3 className="font-bold text-lg text-secondary-container">{APP_TEXT.NEWS.MOST_READ_TITLE}</h3>
        </div>

        <div className="divide-y divide-outline-variant/30">
          {mostReadArticles.map((article, idx) => (
            <Link
              key={article.id}
              href={ROUTES.blogDetail(article.slug, article.categorySlug)}
              className="group flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0"
            >
              <span className="text-2xl font-extrabold text-surface-dim group-hover:text-primary/60 transition-colors leading-none w-8 shrink-0 pt-0.5">
                {formatTwoDigitRank(idx + 1)}
              </span>
              <div className="min-w-0 flex-1">
                <h4 className="font-bold text-sm text-on-surface group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                  {article.title}
                </h4>
                <p className="text-xs text-outline mt-1">
                  {formatViewCount(article.viewCount)} {APP_TEXT.NEWS.VIEWS_SUFFIX}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Promo Ad Banner Image */}
      <Link
        href={ROUTES.DEFAULT_CATEGORIES_SLUG}
        className="group block relative w-full aspect-[3/4] rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-300"
      >
        <Image
          src={ASSETS.AD_BLOG_SIDEBAR}
          alt={APP_TEXT.NEWS.PROMO_TITLE}
          fill
          unoptimized
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
      </Link>
    </aside>
  );
}
