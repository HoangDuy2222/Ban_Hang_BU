'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ChevronRight,
  BriefcaseMedical,
  Calendar,
  List,
  Info,
  Newspaper,
  ArrowRight,
  Pill,
  Eye,
  FileText,
} from 'lucide-react';
import { Avatar, Button, message } from 'antd';
import { APP_TEXT } from '@/constants/text';
import { ASSETS } from '@/constants/assets';
import { ROUTES } from '@/constants/routes';
import { NEWS_UI_SIZES } from '@/constants/news';
import { authService } from '@/services/auth-service';
import { cartService } from '@/services/cart-service';
import { formatVnd } from '@/utils/format';
import { addedToCart } from '@/utils/text-utils';
import {
  extractTocAndInjectIds,
  formatNewsDate,
  formatViewCount,
  getCategoryBadgeClasses,
} from '@/utils/news-utils';
import type { NewsArticle } from '@/types/news';
import type { Product } from '@/types/product';

interface NewsDetailViewProps {
  article: NewsArticle;
}

export default function NewsDetailView({ article }: NewsDetailViewProps) {
  const router = useRouter();
  const [buyingProductId, setBuyingProductId] = useState<number | null>(null);
  const [messageApi, contextHolder] = message.useMessage();

  const { processedHtml, headings } = useMemo(
    () => extractTocAndInjectIds(article.content),
    [article.content]
  );

  const handleBuyProduct = async (product: Product) => {
    const user = authService.getUser();
    if (!user) {
      router.push(ROUTES.product(product.slug));
      return;
    }

    try {
      setBuyingProductId(product.id);
      await cartService.addToCart(product.id, 1);
      messageApi.success(addedToCart(product.name));
    } catch {
      router.push(ROUTES.product(product.slug));
    } finally {
      setBuyingProductId(null);
    }
  };

  const authorInitial = article.authorName
    ? article.authorName.trim().charAt(0).toUpperCase()
    : APP_TEXT.HEADER.AVATAR_FALLBACK;

  const relatedArticles = article.relatedArticles ?? [];
  const suggestedProducts = article.suggestedProducts ?? [];

  return (
    <main className="w-full relative pb-16 overflow-hidden">
      {contextHolder}
      <div
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat bg-fixed pointer-events-none"
        style={{ backgroundImage: `url('${ASSETS.BG_BLOG_PAGE}')` }}
      />
      <div className="absolute inset-0 z-0 bg-background/45 pointer-events-none" />

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-outline mb-6"
        >
          <Link href={ROUTES.HOME} className="hover:text-primary transition-colors">
            {APP_TEXT.NEWS.BREADCRUMB_HOME}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <Link href={ROUTES.BLOG} className="hover:text-primary transition-colors">
            {APP_TEXT.NEWS.BREADCRUMB_NEWS}
          </Link>
          {article.categoryName && (
            <>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              <Link
                href={
                  article.categoryId
                    ? `${ROUTES.BLOG}?categoryId=${article.categoryId}`
                    : ROUTES.BLOG
                }
                className="hover:text-primary transition-colors"
              >
                {article.categoryName}
              </Link>
            </>
          )}
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="font-semibold text-on-surface">{APP_TEXT.NEWS.BREADCRUMB_DETAIL}</span>
        </nav>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Article Card */}
          <article className="lg:col-span-8 min-w-0 overflow-hidden bg-surface-container-lowest rounded-2xl border border-outline-variant/50 p-6 sm:p-10 shadow-sm">
            {/* Category Badge */}
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${getCategoryBadgeClasses(
                article.categoryBadgeTheme
              )}`}
            >
              <BriefcaseMedical className="w-3.5 h-3.5" />
              <span>{article.categoryName}</span>
            </span>

            {/* Title */}
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-on-surface leading-tight mt-4 mb-6">
              {article.title}
            </h1>

            {/* Author & Meta Bar */}
            <div className="flex items-center gap-3.5 pb-6 border-b border-outline-variant/40">
              {article.authorAvatar ? (
                <Avatar
                  size={NEWS_UI_SIZES.AVATAR_SIZE}
                  src={article.authorAvatar}
                  alt={article.authorName}
                  className="shrink-0 border border-outline-variant/50"
                />
              ) : (
                <Avatar
                  size={NEWS_UI_SIZES.AVATAR_SIZE}
                  className="bg-primary-fixed text-primary font-extrabold shrink-0"
                >
                  {authorInitial}
                </Avatar>
              )}

              <div className="min-w-0">
                <p className="font-bold text-sm sm:text-base text-on-surface leading-snug">
                  {article.authorName}
                </p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-outline mt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatNewsDate(article.publishedDate)}</span>
                  </span>
                  <span>•</span>
                  <span>
                    {article.readingMinutes} {APP_TEXT.NEWS.READING_MINUTES_SUFFIX}
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" />
                    <span>
                      {formatViewCount(article.viewCount)} {APP_TEXT.NEWS.VIEWS_SUFFIX}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            {/* Cover Image + Caption */}
            {article.thumbnailUrl && (
              <figure className="mt-6 mb-7">
                <div className="relative w-full h-64 sm:h-[420px] rounded-2xl overflow-hidden bg-surface-container">
                  <Image
                    src={article.thumbnailUrl}
                    alt={article.title}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
                {article.imageCaption && (
                  <figcaption className="text-xs sm:text-sm text-on-surface-variant italic text-center mt-3 px-2">
                    {article.imageCaption}
                  </figcaption>
                )}
              </figure>
            )}

            {/* Table of Contents (Mục lục bài viết) */}
            {headings.length > 0 && (
              <div className="bg-surface-container-low/80 border border-primary-fixed rounded-2xl p-5 sm:p-6 my-6">
                <div className="flex items-center gap-2 mb-3">
                  <List className="w-4 h-4 text-primary shrink-0" />
                  <h2 className="font-bold text-base text-on-surface">
                    {APP_TEXT.NEWS.TOC_TITLE}
                  </h2>
                </div>
                <ul className="space-y-2">
                  {headings.map((item) => (
                    <li
                      key={item.id}
                      className={
                        item.level === NEWS_UI_SIZES.HEADING_LEVEL_H3 ? 'pl-4' : ''
                      }
                    >
                      <a
                        href={`#${item.id}`}
                        className="text-sm text-on-surface-variant hover:text-primary transition-colors font-medium block leading-relaxed"
                      >
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Rich HTML Content */}
            <div
              className="prose prose-slate max-w-none wrap-break-word font-sans prose-headings:font-sans prose-headings:text-on-surface prose-headings:font-bold prose-h2:text-xl sm:prose-h2:text-2xl prose-h2:mt-8 prose-h2:mb-3 prose-h3:text-lg prose-p:text-on-surface-variant prose-p:leading-relaxed prose-li:text-on-surface-variant prose-strong:text-on-surface prose-a:text-primary"
              dangerouslySetInnerHTML={{ __html: processedHtml }}
            />

            {/* Important Medical Note Callout */}
            {article.medicalNote && (
              <div className="my-8 border-l-4 border-primary bg-surface-container-low rounded-r-2xl p-5 flex items-start gap-3.5">
                <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-primary mb-1">
                    {APP_TEXT.NEWS.MEDICAL_NOTE_TITLE}
                  </h3>
                  <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                    {article.medicalNote}
                  </p>
                </div>
              </div>
            )}

            {/* Bottom Tags / Keywords */}
            {article.tags && article.tags.length > 0 && (
              <div className="pt-6 mt-8 border-t border-outline-variant/40 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-outline mr-1">
                  {APP_TEXT.NEWS.TAGS_LABEL}
                </span>
                {article.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`${ROUTES.BLOG}?keyword=${encodeURIComponent(tag)}`}
                    className="px-3 py-1 rounded-full bg-surface-container-low hover:bg-primary-fixed text-primary text-xs font-semibold transition-colors"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </article>

          {/* Right Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Widget 1: Related Articles */}
            {relatedArticles.length > 0 && (
              <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/50 p-6 shadow-sm">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-outline-variant/40">
                  <h3 className="font-bold text-lg text-primary">
                    {APP_TEXT.NEWS.RELATED_ARTICLES_TITLE}
                  </h3>
                  <Newspaper className="w-4 h-4 text-primary shrink-0" />
                </div>

                <div className="space-y-4">
                  {relatedArticles.map((rel) => (
                    <Link
                      key={rel.id}
                      href={ROUTES.blogDetail(rel.slug, rel.categorySlug)}
                      className="group flex items-start gap-3.5"
                    >
                      <div className="relative w-16 h-14 rounded-xl overflow-hidden bg-surface-container shrink-0">
                        {rel.thumbnailUrl ? (
                          <Image
                            src={rel.thumbnailUrl}
                            alt={rel.title}
                            fill
                            unoptimized
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-primary/35">
                            <FileText className="w-6 h-6" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-bold text-xs sm:text-sm text-on-surface group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                          {rel.title}
                        </h4>
                        <p className="text-[11px] text-outline mt-1">
                          {formatNewsDate(rel.publishedDate)} • {rel.readingMinutes}{' '}
                          {APP_TEXT.NEWS.READING_MINUTES_SUFFIX}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Widget 2: Promo Banner Card */}
            <div className="bg-primary text-on-primary rounded-2xl p-6 shadow-md relative overflow-hidden">
              <div className="absolute -bottom-10 -right-10 w-36 h-36 rounded-full bg-on-primary/10 pointer-events-none" />

              <span className="inline-block px-2.5 py-1 rounded-md bg-secondary-container text-on-secondary text-[11px] font-bold mb-3">
                {APP_TEXT.NEWS.PROMO_BADGE}
              </span>

              <h3 className="text-xl font-extrabold text-on-primary leading-snug mb-2.5">
                {APP_TEXT.NEWS.PROMO_TITLE}
              </h3>

              <p className="text-xs sm:text-sm text-on-primary/85 leading-relaxed mb-5">
                {APP_TEXT.NEWS.PROMO_DESC}
              </p>

              <Link
                href={ROUTES.DEFAULT_CATEGORIES_SLUG}
                className="w-full inline-flex items-center justify-center gap-2 bg-secondary-container hover:bg-orange text-on-secondary font-bold text-sm py-2.5 px-4 rounded-xl transition-colors shadow-sm"
              >
                <span>{APP_TEXT.NEWS.PROMO_CTA}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Widget 3: Suggested Products */}
            {suggestedProducts.length > 0 && (
              <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/50 p-6 shadow-sm">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-outline-variant/40">
                  <h3 className="font-bold text-lg text-on-surface">
                    {APP_TEXT.NEWS.SUGGESTED_PRODUCTS_TITLE}
                  </h3>
                  <Pill className="w-4 h-4 text-primary shrink-0" />
                </div>

                <div className="space-y-4">
                  {suggestedProducts.map((prod) => {
                    const displayPrice =
                      prod.promotionPrice && prod.promotionPrice > 0
                        ? prod.promotionPrice
                        : prod.price;

                    return (
                      <div
                        key={prod.id}
                        className="flex items-center justify-between gap-3 py-1"
                      >
                        <Link
                          href={ROUTES.product(prod.slug)}
                          className="flex items-center gap-3 min-w-0 flex-1 group"
                        >
                          <div className="relative w-12 h-12 rounded-xl bg-surface-container-low border border-outline-variant/40 flex items-center justify-center overflow-hidden shrink-0">
                            {prod.imageUrl ? (
                              <Image
                                src={prod.imageUrl}
                                alt={prod.name}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            ) : (
                              <Pill className="w-5 h-5 text-primary" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <h4 className="font-bold text-xs sm:text-sm text-on-surface group-hover:text-primary transition-colors truncate">
                              {prod.name}
                            </h4>
                            <p className="text-[11px] text-outline truncate">
                              {[prod.categoryName, prod.unitName].filter(Boolean).join(' • ')}
                            </p>
                            <p className="text-xs sm:text-sm font-extrabold text-primary mt-0.5">
                              {formatVnd(displayPrice)}
                            </p>
                          </div>
                        </Link>

                        <Button
                          type="default"
                          size="small"
                          loading={buyingProductId === prod.id}
                          onClick={() => void handleBuyProduct(prod)}
                          className="px-3.5! py-1.5! h-auto! rounded-lg! bg-primary-fixed! hover:bg-primary! text-primary! hover:text-on-primary! font-bold! text-xs! transition-colors shrink-0 border-0! shadow-none!"
                        >
                          {APP_TEXT.NEWS.BTN_BUY}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
