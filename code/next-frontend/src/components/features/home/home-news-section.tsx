'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Calendar, Eye, FileText, Newspaper, Stethoscope } from 'lucide-react';
import { Empty, Skeleton } from 'antd';
import { APP_TEXT } from '@/constants/text';
import { ROUTES } from '@/constants/routes';
import { NEWS_PAGINATION } from '@/constants/news';
import { newsService } from '@/services/news-service';
import { formatNewsDate, formatViewCount, getCategoryBadgeClasses } from '@/utils/news-utils';
import type { NewsArticle } from '@/types/news';

export const HomeNewsSection = () => {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    newsService
      .getPublishedArticles({
        page: 0,
        size: NEWS_PAGINATION.HOME_LATEST_COUNT,
      })
      .then((res) => {
        if (!cancelled) {
          setArticles(Array.isArray(res.items) ? res.items : []);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setArticles([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="space-y-6 sm:space-y-8 pt-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-outline-variant/40 pb-6">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2.5 sm:p-3 bg-gradient-to-br from-primary to-secondary text-on-primary rounded-2xl shadow-lg shadow-primary/20 shrink-0">
            <Newspaper className="w-6 h-6 sm:w-8 sm:h-8 opacity-90" />
          </div>
          <div>
            <h2 className="text-xl sm:text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary tracking-tight">
              {APP_TEXT.HOME.LATEST_NEWS}
            </h2>
            <p className="text-sm text-on-surface-variant mt-1">
              {APP_TEXT.HOME.LATEST_NEWS_SUBTITLE}
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: NEWS_PAGINATION.HOME_LATEST_COUNT }).map((_, idx) => (
            <div
              key={`home-news-skeleton-${idx}`}
              className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant/40 shadow-sm"
            >
              <Skeleton.Image active className="w-full! h-44! mb-4 rounded-xl" />
              <Skeleton active paragraph={{ rows: 3 }} />
            </div>
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="bg-surface-container-lowest/80 backdrop-blur-md rounded-2xl border border-outline-variant/50 py-12 px-6">
          <Empty description={APP_TEXT.HOME.EMPTY_NEWS} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <Link
              key={article.id}
              href={ROUTES.blogDetail(article.slug, article.categorySlug)}
              className="group bg-surface-container-lowest rounded-2xl border border-outline-variant/50 hover:border-primary/30 overflow-hidden flex flex-col shadow-sm hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="relative w-full h-52 overflow-hidden bg-surface-container shrink-0">
                {article.thumbnailUrl ? (
                  <Image
                    src={article.thumbnailUrl}
                    alt={article.title}
                    fill
                    unoptimized
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-primary/35">
                    <FileText className="w-12 h-12" />
                  </div>
                )}
              </div>

              <div className="p-5 flex flex-col justify-between flex-1">
                <div>
                  <span
                    className={`inline-block px-3 py-0.5 rounded-full text-[11px] font-bold ${getCategoryBadgeClasses(
                      article.categoryBadgeTheme
                    )}`}
                  >
                    {article.categoryName}
                  </span>

                  <h3 className="font-bold text-base sm:text-lg text-on-surface group-hover:text-primary transition-colors mt-2.5 mb-2 line-clamp-2 leading-snug">
                    {article.title}
                  </h3>

                  {article.summary && (
                    <p className="text-sm text-on-surface-variant line-clamp-2 leading-relaxed mb-4">
                      {article.summary}
                    </p>
                  )}
                </div>

                <div className="pt-3.5 border-t border-outline-variant/30 flex items-center justify-between gap-2 text-xs text-outline">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-on-surface truncate">
                    <Stethoscope className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="truncate">{article.authorName}</span>
                  </span>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{formatNewsDate(article.publishedDate)}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      <span>{formatViewCount(article.viewCount)}</span>
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="flex justify-center pt-2">
        <Link
          href={ROUTES.BLOG}
          className="group inline-flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-secondary text-on-primary! font-bold h-12 px-10 rounded-full shadow-lg hover:shadow-xl hover:opacity-95 transition-all duration-300 w-full sm:w-auto"
        >
          <span>{APP_TEXT.NEWS.VIEW_ALL_ARTICLES_BTN}</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </section>
  );
};
