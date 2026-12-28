'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Star, User as UserIcon, FileText } from 'lucide-react';
import { APP_TEXT } from '@/constants/text';
import { ROUTES } from '@/constants/routes';
import { ASSETS } from '@/constants/assets';
import { formatNewsDate, getCategoryBadgeClasses } from '@/utils/news-utils';
import type { NewsArticle } from '@/types/news';

interface NewsFeaturedSectionProps {
  featuredMain?: NewsArticle | null;
  featuredSub: NewsArticle[];
}

export default function NewsFeaturedSection({
  featuredMain,
  featuredSub,
}: NewsFeaturedSectionProps) {
  if (!featuredMain) {
    return null;
  }

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8 mb-8 border-b border-outline-variant/60">
      {/* Main Featured Card */}
      <Link
        href={ROUTES.blogDetail(featuredMain.slug, featuredMain.categorySlug)}
        className="lg:col-span-7 group relative rounded-2xl overflow-hidden min-h-[360px] sm:min-h-[430px] flex flex-col justify-end shadow-md hover:shadow-lg transition-all duration-300 bg-inverse-surface"
      >
        <Image
          src={featuredMain.thumbnailUrl || ASSETS.BG_BANNER}
          alt={featuredMain.title}
          fill
          unoptimized
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-on-background via-on-background/65 to-transparent" />

        <div className="relative z-10 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 mb-3.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary text-xs font-bold shadow-sm">
              <Star className="w-3.5 h-3.5 fill-current" />
              {APP_TEXT.NEWS.FEATURED_BADGE}
            </span>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-on-primary/20 backdrop-blur-md text-on-primary border border-on-primary/25 text-xs font-semibold">
              {featuredMain.categoryName}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-on-primary leading-snug mb-3 group-hover:text-secondary-fixed transition-colors line-clamp-3">
            {featuredMain.title}
          </h2>

          {featuredMain.summary && (
            <p className="text-sm sm:text-base text-on-primary/85 line-clamp-2 mb-4 leading-relaxed max-w-2xl">
              {featuredMain.summary}
            </p>
          )}

          <div className="flex items-center gap-2 text-xs sm:text-sm text-on-primary/80 font-medium">
            <UserIcon className="w-3.5 h-3.5 shrink-0" />
            <span>{featuredMain.authorName}</span>
            <span>•</span>
            <span>{formatNewsDate(featuredMain.publishedDate)}</span>
          </div>
        </div>
      </Link>

      {/* Sub-Featured Stack (2 Cards) */}
      <div className="lg:col-span-5 flex flex-col gap-6">
        {featuredSub.map((item) => (
          <Link
            key={item.id}
            href={ROUTES.blogDetail(item.slug, item.categorySlug)}
            className="group bg-surface-container-lowest rounded-2xl border border-outline-variant/50 overflow-hidden flex flex-col sm:flex-row flex-1 shadow-sm hover:shadow-md transition-all duration-300"
          >
            <div className="sm:w-44 h-44 sm:h-auto shrink-0 relative overflow-hidden bg-surface-container">
              {item.thumbnailUrl ? (
                <Image
                  src={item.thumbnailUrl}
                  alt={item.title}
                  fill
                  unoptimized
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-primary/40">
                  <FileText className="w-10 h-10" />
                </div>
              )}
            </div>

            <div className="p-4 sm:p-5 flex flex-col justify-between flex-1 min-w-0">
              <div>
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${getCategoryBadgeClasses(
                    item.categoryBadgeTheme
                  )}`}
                >
                  {item.categoryName}
                </span>

                <h3 className="font-bold text-base sm:text-lg text-on-surface leading-snug line-clamp-2 mt-2 group-hover:text-primary transition-colors">
                  {item.title}
                </h3>

                {item.summary && (
                  <p className="text-xs sm:text-sm text-on-surface-variant line-clamp-2 mt-1.5 leading-relaxed">
                    {item.summary}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 text-xs text-outline pt-3 mt-3 border-t border-outline-variant/30">
                <span className="font-medium text-on-surface-variant truncate">
                  {item.authorName}
                </span>
                <span className="shrink-0">{formatNewsDate(item.publishedDate)}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
