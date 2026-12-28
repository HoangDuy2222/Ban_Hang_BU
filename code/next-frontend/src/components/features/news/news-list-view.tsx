'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BriefcaseMedical,
  Calendar,
  Eye,
  Stethoscope,
  FileText,
  Search,
  X,
} from 'lucide-react';
import { Pagination, Skeleton, Empty, Button, Input } from 'antd';
import { APP_TEXT } from '@/constants/text';
import { ASSETS } from '@/constants/assets';
import { ROUTES } from '@/constants/routes';
import { NEWS_PAGINATION } from '@/constants/news';
import { newsService } from '@/services/news-service';
import { formatNewsDate, formatViewCount, getCategoryBadgeClasses } from '@/utils/news-utils';
import type { NewsHomeResponse } from '@/types/news';
import NewsFeaturedSection from './news-featured-section';
import NewsSidebar from './news-sidebar';

export default function NewsListView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const allArticlesRef = useRef<HTMLElement | null>(null);

  const catParam = searchParams.get('categoryId');
  const selectedCategoryId = catParam ? Number(catParam) : null;
  const keyword = searchParams.get('keyword') || '';
  const trimmedKeyword = keyword.trim();
  const isKeywordMode = Boolean(trimmedKeyword);

  // Local pagination strictly within the top 10 latest articles
  const [latestPage, setLatestPage] = useState<number>(1);

  // Server pagination & search input for "Tất cả bài viết" (full-width section)
  const [allPage, setAllPage] = useState<number>(0);
  const [searchDraft, setSearchDraft] = useState<string>(keyword);
  const [reloadNonce, setReloadNonce] = useState<number>(0);

  const [homeData, setHomeData] = useState<NewsHomeResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    setSearchDraft(keyword);
  }, [keyword]);

  useEffect(() => {
    let cancelled = false;

    newsService
      .getNewsHome({
        page: allPage,
        size: NEWS_PAGINATION.ALL_ARTICLES_PAGE_SIZE,
        categoryId: selectedCategoryId,
        keyword,
      })
      .then((res) => {
        if (!cancelled) {
          setHomeData(res);
          setError(false);
        }
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) {
          setError(true);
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
  }, [allPage, selectedCategoryId, keyword, reloadNonce]);

  const scrollToAllArticles = () => {
    allArticlesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const updateUrlParams = (nextCatId: number | null, nextKw: string) => {
    const params = new URLSearchParams();
    if (nextCatId) {
      params.set('categoryId', String(nextCatId));
    }
    if (nextKw.trim()) {
      params.set('keyword', nextKw.trim());
    }
    const qs = params.toString();
    router.replace(qs ? `${ROUTES.BLOG}?${qs}` : ROUTES.BLOG, { scroll: false });
  };

  const handleSelectCategory = (catId: number | null) => {
    setLoading(true);
    setAllPage(0);
    updateUrlParams(catId, keyword);
  };

  const handleSearchSubmit = (value: string) => {
    setLoading(true);
    setAllPage(0);
    updateUrlParams(selectedCategoryId, value);
    if (value.trim()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleClearKeyword = () => {
    setLoading(true);
    setSearchDraft('');
    setAllPage(0);
    updateUrlParams(selectedCategoryId, '');
  };

  const handleExitKeywordMode = () => {
    setLoading(true);
    setSearchDraft('');
    setAllPage(0);
    updateUrlParams(null, '');
  };

  const handleRetry = () => {
    setLoading(true);
    setError(false);
    setReloadNonce((prev) => prev + 1);
  };

  // Top 10 latest articles (strictly capped at 10)
  const safeLatestList = Array.isArray(homeData?.latestArticles)
    ? homeData.latestArticles
    : [];
  const topTenLatest = safeLatestList.slice(0, NEWS_PAGINATION.LATEST_MAX_COUNT);
  const latestStartIdx = (latestPage - 1) * NEWS_PAGINATION.LATEST_DISPLAY_SIZE;
  const visibleLatestItems = topTenLatest.slice(
    latestStartIdx,
    latestStartIdx + NEWS_PAGINATION.LATEST_DISPLAY_SIZE
  );

  // Full-width "Tất cả bài viết"
  const allArticleItems = homeData?.allArticles?.items ?? [];
  const totalAllArticles = homeData?.allArticles?.totalItems ?? 0;
  const categories = homeData?.categories ?? [];

  return (
    <main className="w-full relative pb-16 overflow-hidden">
      {/* Full-page wave background image layer */}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat bg-fixed pointer-events-none"
        style={{ backgroundImage: `url('${ASSETS.BG_BLOG_PAGE}')` }}
      />
      <div className="absolute inset-0 z-0 bg-background/40 pointer-events-none" />

      {/* Top Pharmacy Hero Banner with Gradient Overlay */}
      <section className="relative z-10 w-full overflow-hidden border-b border-primary/20 shadow-md">
        <div className="absolute inset-0">
          <Image
            src={ASSETS.BG_BLOG_HERO}
            alt={APP_TEXT.NEWS.HERO_BG_ALT}
            fill
            priority
            unoptimized
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-hero-from/90 via-hero-via/80 to-primary/55" />
          <div className="absolute -top-16 -right-16 w-72 h-72 rounded-full bg-secondary-container/20 blur-3xl pointer-events-none" />
        </div>

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-on-primary/15 backdrop-blur-md border border-on-primary/25 text-on-primary text-xs font-extrabold uppercase tracking-wider mb-3.5 shadow-sm">
              <BriefcaseMedical className="w-4 h-4 text-secondary-fixed shrink-0" />
              <span>{APP_TEXT.NEWS.EYEBROW_BADGE}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-on-primary tracking-tight drop-shadow-sm">
              {APP_TEXT.NEWS.PAGE_TITLE}
            </h1>
            <p className="text-sm sm:text-base text-on-primary/90 mt-2.5 leading-relaxed drop-shadow-sm">
              {APP_TEXT.NEWS.PAGE_SUBTITLE}
            </p>
          </div>
        </div>
      </section>

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8">

        {loading && !homeData ? (
          isKeywordMode ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/40">
                <Skeleton active paragraph={{ rows: 4 }} />
              </div>
              <div className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/40">
                <Skeleton active paragraph={{ rows: 4 }} />
              </div>
              <div className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/40">
                <Skeleton active paragraph={{ rows: 4 }} />
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-surface-container-lowest rounded-2xl p-6 h-[400px]">
                  <Skeleton active paragraph={{ rows: 6 }} />
                </div>
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-surface-container-lowest rounded-2xl p-5 h-[188px]">
                    <Skeleton active paragraph={{ rows: 3 }} />
                  </div>
                  <div className="bg-surface-container-lowest rounded-2xl p-5 h-[188px]">
                    <Skeleton active paragraph={{ rows: 3 }} />
                  </div>
                </div>
              </div>
            </div>
          )
        ) : error ? (
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/50 p-12 text-center">
            <p className="text-on-surface-variant mb-4">{APP_TEXT.NEWS.ERROR_LOAD_NEWS}</p>
            <Button type="primary" onClick={handleRetry}>
              {APP_TEXT.NEWS.RETRY_BTN}
            </Button>
          </div>
        ) : (
          <>
            {!isKeywordMode && (
              <>
                {/* 1. Featured Section (Main + 2 Sub-Featured) */}
                <NewsFeaturedSection
                  featuredMain={homeData?.featuredMain}
                  featuredSub={homeData?.featuredSub ?? []}
                />

                {/* 2. Middle 2-Column Content: Top 10 Latest Articles + Right Sidebar */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Left Column: Only 10 Latest Articles */}
                  <section className="lg:col-span-8 lg:border-r lg:border-outline-variant/60 lg:pr-8">
                    <div className="flex items-center justify-between gap-3 pb-3.5 mb-5 border-b border-outline-variant/60">
                      <div className="flex items-center gap-2.5">
                        <span className="w-1 h-6 rounded-full bg-primary shrink-0" />
                        <h2 className="text-xl sm:text-2xl font-extrabold text-primary">
                          {APP_TEXT.NEWS.LATEST_SECTION_TITLE}
                        </h2>
                      </div>
                    </div>

                    {topTenLatest.length === 0 ? (
                      <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/50 py-14 px-6">
                        <Empty description={APP_TEXT.NEWS.EMPTY_ARTICLES} />
                      </div>
                    ) : (
                      <div className="space-y-5">
                        {visibleLatestItems.map((article) => (
                          <Link
                            key={article.id}
                            href={ROUTES.blogDetail(article.slug, article.categorySlug)}
                            className="group bg-surface-container-lowest rounded-2xl border border-outline-variant/50 overflow-hidden flex flex-col sm:flex-row shadow-sm hover:shadow-md transition-all duration-300"
                          >
                            <div className="sm:w-60 h-48 sm:h-auto shrink-0 relative overflow-hidden bg-surface-container">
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

                            <div className="p-5 flex flex-col justify-between flex-1 min-w-0">
                              <div>
                                <span
                                  className={`inline-block px-3 py-0.5 rounded-full text-[11px] font-bold ${getCategoryBadgeClasses(
                                    article.categoryBadgeTheme
                                  )}`}
                                >
                                  {article.categoryName}
                                </span>

                                <h3 className="font-bold text-lg text-on-surface group-hover:text-primary transition-colors mt-2 mb-1.5 line-clamp-2 leading-snug">
                                  {article.title}
                                </h3>

                                {article.summary && (
                                  <p className="text-sm text-on-surface-variant line-clamp-2 leading-relaxed mb-3.5">
                                    {article.summary}
                                  </p>
                                )}
                              </div>

                              <div className="pt-3 border-t border-outline-variant/30 flex flex-wrap items-center justify-between gap-2 text-xs text-outline">
                                <span className="inline-flex items-center gap-1.5 font-semibold text-on-surface">
                                  <Stethoscope className="w-3.5 h-3.5 text-primary shrink-0" />
                                  <span>{article.authorName}</span>
                                </span>

                                <div className="flex items-center gap-4">
                                  <span className="inline-flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                                    <span>{formatNewsDate(article.publishedDate)}</span>
                                  </span>
                                  <span className="inline-flex items-center gap-1">
                                    <Eye className="w-3.5 h-3.5 shrink-0" />
                                    <span>
                                      {formatViewCount(article.viewCount)} {APP_TEXT.NEWS.VIEWS_SUFFIX}
                                    </span>
                                  </span>
                                </div>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}

                    {topTenLatest.length > NEWS_PAGINATION.LATEST_DISPLAY_SIZE && (
                      <div className="mt-6 flex justify-center">
                        <Pagination
                          current={latestPage}
                          pageSize={NEWS_PAGINATION.LATEST_DISPLAY_SIZE}
                          total={topTenLatest.length}
                          showSizeChanger={false}
                          onChange={(nextP) => setLatestPage(nextP)}
                        />
                      </div>
                    )}
                  </section>

                  {/* Right Sidebar */}
                  <div className="lg:col-span-4">
                    <NewsSidebar mostReadArticles={homeData?.mostReadArticles ?? []} />
                  </div>
                </div>
              </>
            )}

            {/* 3. Full-Width Section: Tất cả bài viết / Bài viết theo từ khóa */}
            <section
              ref={allArticlesRef}
              className={
                isKeywordMode
                  ? 'scroll-mt-28'
                  : 'pt-10 mt-10 border-t border-outline-variant/60 scroll-mt-28'
              }
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 mb-5 border-b border-outline-variant/60">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="w-1 h-6 rounded-full bg-primary shrink-0" />
                  <h2 className="text-xl sm:text-2xl font-extrabold text-primary">
                    {isKeywordMode
                      ? APP_TEXT.NEWS.KEYWORD_SECTION_TITLE
                      : APP_TEXT.NEWS.ALL_ARTICLES_SECTION_TITLE}
                  </h2>
                  <span className="px-3 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-xs font-bold">
                    {APP_TEXT.NEWS.TOTAL_ARTICLES_LABEL.replace(
                      '{count}',
                      formatViewCount(totalAllArticles)
                    )}
                  </span>

                  {isKeywordMode && (
                    <Button
                      type="text"
                      size="small"
                      onClick={handleClearKeyword}
                      icon={<X className="w-3.5 h-3.5" />}
                      iconPlacement="end"
                      className="inline-flex! items-center! gap-1! px-3! py-1! h-auto! rounded-full! bg-primary-fixed! text-primary! text-xs! font-bold! border-0!"
                    >
                      #{trimmedKeyword}
                    </Button>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                  {isKeywordMode && (
                    <Button
                      type="default"
                      onClick={handleExitKeywordMode}
                      icon={<ArrowLeft className="w-4 h-4" />}
                      className="inline-flex! items-center! justify-center! gap-1.5! rounded-xl! font-semibold! bg-surface-container-lowest! text-primary! border-primary/40! hover:border-primary! hover:bg-primary-fixed/40! shrink-0"
                    >
                      {APP_TEXT.NEWS.VIEW_ALL_ARTICLES_BTN}
                    </Button>
                  )}

                  <div className="w-full sm:w-72 md:w-80">
                    <Input
                      allowClear
                      value={searchDraft}
                      onChange={(e) => {
                        const nextVal = e.target.value;
                        setSearchDraft(nextVal);
                        if (!nextVal) {
                          handleSearchSubmit('');
                        }
                      }}
                      onPressEnter={() => handleSearchSubmit(searchDraft)}
                      prefix={<Search className="w-4 h-4 text-outline mr-1" />}
                      placeholder={APP_TEXT.NEWS.SEARCH_PLACEHOLDER}
                      className="rounded-xl!"
                    />
                  </div>
                </div>
              </div>

              {/* Full-Width Category Filter Pills */}
              {categories.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mb-6">
                  <Button
                    type={selectedCategoryId === null ? 'primary' : 'default'}
                    size="small"
                    shape="round"
                    onClick={() => handleSelectCategory(null)}
                    className={`px-4! py-1.5! h-auto! text-xs! font-bold! transition-all ${selectedCategoryId === null
                      ? 'shadow-sm!'
                      : 'bg-surface-container-lowest! text-on-surface-variant! border-outline-variant/60! hover:border-primary! hover:text-primary!'
                      }`}
                  >
                    {APP_TEXT.NEWS.ALL_CATEGORIES}
                  </Button>
                  {categories.map((cat) => (
                    <Button
                      key={cat.id}
                      type={selectedCategoryId === cat.id ? 'primary' : 'default'}
                      size="small"
                      shape="round"
                      onClick={() => handleSelectCategory(cat.id)}
                      className={`px-4! py-1.5! h-auto! text-xs! font-bold! transition-all ${selectedCategoryId === cat.id
                        ? 'shadow-sm!'
                        : 'bg-surface-container-lowest! text-on-surface-variant! border-outline-variant/60! hover:border-primary! hover:text-primary!'
                        }`}
                    >
                      {cat.name}
                    </Button>
                  ))}
                </div>
              )}

              {/* Full-Width 3-Column Card Grid */}
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/40">
                    <Skeleton active paragraph={{ rows: 4 }} />
                  </div>
                  <div className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/40">
                    <Skeleton active paragraph={{ rows: 4 }} />
                  </div>
                  <div className="bg-surface-container-lowest rounded-2xl p-6 border border-outline-variant/40">
                    <Skeleton active paragraph={{ rows: 4 }} />
                  </div>
                </div>
              ) : allArticleItems.length === 0 ? (
                <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/50 py-14 px-6 flex flex-col items-center gap-4">
                  <Empty
                    description={
                      isKeywordMode
                        ? APP_TEXT.NEWS.EMPTY_KEYWORD_ARTICLES.replace('{keyword}', trimmedKeyword)
                        : APP_TEXT.NEWS.EMPTY_ARTICLES
                    }
                  />
                  {isKeywordMode && (
                    <Button
                      type="primary"
                      onClick={handleExitKeywordMode}
                      icon={<ArrowLeft className="w-4 h-4" />}
                      className="rounded-xl! font-semibold!"
                    >
                      {APP_TEXT.NEWS.VIEW_ALL_ARTICLES_BTN}
                    </Button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {allArticleItems.map((article) => (
                    <Link
                      key={article.id}
                      href={ROUTES.blogDetail(article.slug, article.categorySlug)}
                      className="group bg-surface-container-lowest rounded-2xl border border-outline-variant/50 overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-all duration-300"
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

              {totalAllArticles > NEWS_PAGINATION.ALL_ARTICLES_PAGE_SIZE && (
                <div className="mt-8 flex justify-center">
                  <Pagination
                    current={allPage + 1}
                    pageSize={NEWS_PAGINATION.ALL_ARTICLES_PAGE_SIZE}
                    total={totalAllArticles}
                    showSizeChanger={false}
                    onChange={(nextP) => {
                      setLoading(true);
                      setAllPage(nextP - 1);
                      scrollToAllArticles();
                    }}
                  />
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
