'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Modal, Button, Spin } from 'antd';
import {
  BriefcaseMedical,
  Calendar,
  Eye,
  ExternalLink,
  Info,
  List,
} from 'lucide-react';
import { APP_TEXT } from '@/constants/text';
import { ROUTES } from '@/constants/routes';
import { NEWS_STATUS, NEWS_UI_SIZES } from '@/constants/news';
import { adminNewsService } from '@/services/admin/news-service';
import {
  extractTocAndInjectIds,
  formatNewsDate,
  formatViewCount,
  getCategoryBadgeClasses,
} from '@/utils/news-utils';
import type { NewsArticle } from '@/types/news';

interface NewsPreviewModalProps {
  isOpen: boolean;
  articleId?: number | null;
  onClose: () => void;
}

export default function NewsPreviewModal({
  isOpen,
  articleId,
  onClose,
}: NewsPreviewModalProps) {
  const [article, setArticle] = useState<NewsArticle | null>(null);

  useEffect(() => {
    if (!isOpen || !articleId) {
      return;
    }

    let cancelled = false;

    adminNewsService
      .getArticleById(articleId)
      .then((res) => {
        if (!cancelled) {
          setArticle(res);
        }
      })
      .catch((err) => {
        console.error(err);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, articleId]);

  const loading = Boolean(isOpen && articleId && article?.id !== articleId);

  const { processedHtml, headings } = useMemo(
    () => extractTocAndInjectIds(article?.content),
    [article?.content]
  );

  return (
    <Modal
      open={isOpen}
      onCancel={onClose}
      title={
        <span className="text-lg font-extrabold text-on-surface">
          {APP_TEXT.ADMIN_NEWS.MODAL_PREVIEW_TITLE}
        </span>
      }
      width={NEWS_UI_SIZES.MODAL_WIDTH_PREVIEW}
      destroyOnHidden
      footer={[
        article && !loading && article.status === NEWS_STATUS.PUBLISHED ? (
          <Link
            key="open-public"
            href={ROUTES.blogDetail(article.slug, article.categorySlug)}
            target="_blank"
            className="inline-flex items-center gap-1.5 mr-2 px-4 py-1.5 rounded-lg bg-primary-fixed text-primary font-semibold text-sm hover:bg-primary hover:text-on-primary transition-colors"
          >
            <span>{APP_TEXT.ADMIN_NEWS.BTN_OPEN_PUBLIC}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        ) : null,
        <Button key="close" type="primary" onClick={onClose}>
          {APP_TEXT.ADMIN_NEWS.BTN_CLOSE}
        </Button>,
      ]}
    >
      {loading || !article ? (
        <div className="py-16 flex justify-center">
          <Spin size="large" />
        </div>
      ) : (
        <div className="py-2 space-y-5 max-h-[72vh] overflow-y-auto pr-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${getCategoryBadgeClasses(
                article.categoryBadgeTheme
              )}`}
            >
              <BriefcaseMedical className="w-3.5 h-3.5" />
              <span>{article.categoryName}</span>
            </span>
            <span className="text-xs font-semibold text-outline">
              {APP_TEXT.ADMIN_NEWS.ID_PREFIX_LABEL} {article.articleCode}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-on-surface leading-snug">
            {article.title}
          </h2>

          <div className="flex flex-wrap items-center gap-3 text-xs text-outline pb-4 border-b border-outline-variant/40">
            <span className="font-bold text-on-surface">{article.authorName}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>{formatNewsDate(article.publishedDate)}</span>
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" />
              <span>
                {formatViewCount(article.viewCount)} {APP_TEXT.NEWS.VIEWS_SUFFIX}
              </span>
            </span>
          </div>

          {article.thumbnailUrl && (
            <figure>
              <div className="relative w-full h-60 sm:h-80 rounded-xl overflow-hidden bg-surface-container">
                <Image
                  src={article.thumbnailUrl}
                  alt={article.title}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
              {article.imageCaption && (
                <figcaption className="text-xs text-on-surface-variant italic text-center mt-2">
                  {article.imageCaption}
                </figcaption>
              )}
            </figure>
          )}

          {headings.length > 0 && (
            <div className="bg-surface-container-low border border-primary-fixed rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <List className="w-4 h-4 text-primary" />
                <span className="font-bold text-sm text-on-surface">
                  {APP_TEXT.NEWS.TOC_TITLE}
                </span>
              </div>
              <ul className="space-y-1.5">
                {headings.map((h) => (
                  <li key={h.id} className="text-xs text-on-surface-variant">
                    {h.text}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div
            className="prose prose-slate max-w-none wrap-break-word font-sans prose-headings:font-sans prose-headings:text-on-surface prose-p:text-on-surface-variant"
            dangerouslySetInnerHTML={{ __html: processedHtml }}
          />

          {article.medicalNote && (
            <div className="border-l-4 border-primary bg-surface-container-low rounded-r-xl p-4 flex items-start gap-3">
              <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm text-primary mb-1">
                  {APP_TEXT.NEWS.MEDICAL_NOTE_TITLE}
                </h4>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {article.medicalNote}
                </p>
              </div>
            </div>
          )}

          {article.tags && article.tags.length > 0 && (
            <div className="pt-4 border-t border-outline-variant/40 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-outline">
                {APP_TEXT.NEWS.TAGS_LABEL}
              </span>
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full bg-surface-container text-primary text-xs font-semibold"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
