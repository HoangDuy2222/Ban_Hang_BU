'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import {
  Input,
  Select,
  Table,
  Button,
  Pagination,
  Skeleton,
  Tooltip,
  Dropdown,
  App,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Plus,
  FileText,
  CheckCircle2,
  FileEdit,
  Eye,
  TrendingUp,
  Search,
  FilterX,
  Pencil,
  Trash2,
} from 'lucide-react';
import { APP_TEXT } from '@/constants/text';
import { NEWS_PAGINATION, NEWS_STATUS } from '@/constants/news';
import { adminNewsService } from '@/services/admin/news-service';
import { formatNewsDate, formatViewCount } from '@/utils/news-utils';
import type { NewsArticle, NewsCategory, NewsStats } from '@/types/news';
import NewsFormModal from './news-form-modal';
import NewsPreviewModal from './news-preview-modal';

export default function NewsOverview() {
  const { message, modal } = App.useApp();

  const [stats, setStats] = useState<NewsStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  const [categories, setCategories] = useState<NewsCategory[]>([]);
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loadingTable, setLoadingTable] = useState(true);
  const [totalItems, setTotalItems] = useState(0);

  const [page, setPage] = useState(0);
  const [size, setSize] = useState<number>(NEWS_PAGINATION.ADMIN_PAGE_SIZE);
  const [keyword, setKeyword] = useState('');
  const [categoryId, setCategoryId] = useState<number | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<number | undefined>(undefined);
  const [refreshNonce, setRefreshNonce] = useState<number>(0);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingArticleId, setEditingArticleId] = useState<number | null>(null);
  const [previewArticleId, setPreviewArticleId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    adminNewsService
      .getStats()
      .then((data) => {
        if (!cancelled) {
          setStats(data);
        }
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingStats(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [refreshNonce]);

  useEffect(() => {
    let cancelled = false;

    adminNewsService
      .getCategories()
      .then((list) => {
        if (!cancelled) {
          setCategories(list);
        }
      })
      .catch((err) => {
        console.error(err);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    adminNewsService
      .getArticles({
        page,
        size,
        keyword,
        categoryId,
        status: statusFilter,
      })
      .then((res) => {
        if (!cancelled) {
          setArticles(res.items);
          setTotalItems(res.totalItems);
        }
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) {
          message.error(APP_TEXT.ADMIN_NEWS.FETCH_ERROR);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingTable(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [page, size, keyword, categoryId, statusFilter, refreshNonce, message]);

  const triggerReload = () => {
    setLoadingTable(true);
    setLoadingStats(true);
    setRefreshNonce((prev) => prev + 1);
  };

  const handleResetFilters = () => {
    setLoadingTable(true);
    setKeyword('');
    setCategoryId(undefined);
    setStatusFilter(undefined);
    setPage(0);
  };

  const handleQuickStatusChange = async (article: NewsArticle, nextStatus: number) => {
    if (article.status === nextStatus) {
      return;
    }
    try {
      await adminNewsService.updateArticleStatus(article.id, nextStatus);
      message.success(APP_TEXT.ADMIN_NEWS.STATUS_UPDATE_SUCCESS);
      triggerReload();
    } catch (err) {
      console.error(err);
      message.error(APP_TEXT.ADMIN_NEWS.SAVE_ERROR);
    }
  };

  const handleDelete = (article: NewsArticle) => {
    modal.confirm({
      title: APP_TEXT.ADMIN_NEWS.DELETE_CONFIRM_TITLE,
      content: APP_TEXT.ADMIN_NEWS.DELETE_CONFIRM_DESC,
      okText: APP_TEXT.ADMIN_NEWS.BTN_CONFIRM_DELETE,
      okType: 'danger',
      cancelText: APP_TEXT.ADMIN_NEWS.BTN_CANCEL,
      onOk: async () => {
        try {
          await adminNewsService.deleteArticle(article.id);
          message.success(APP_TEXT.ADMIN_NEWS.DELETE_SUCCESS);
          triggerReload();
        } catch (err) {
          console.error(err);
          message.error(APP_TEXT.ADMIN_NEWS.DELETE_ERROR);
        }
      },
    });
  };

  const renderStatusPill = (record: NewsArticle) => {
    let pillClasses = 'bg-surface-container-high text-on-surface-variant';
    let dotClasses = 'bg-outline';
    let label = APP_TEXT.ADMIN_NEWS.STATUS_HIDDEN;

    if (record.status === NEWS_STATUS.PUBLISHED) {
      pillClasses = 'bg-tertiary-fixed/75 text-tertiary';
      dotClasses = 'bg-tertiary';
      label = APP_TEXT.ADMIN_NEWS.STATUS_PUBLISHED;
    } else if (record.status === NEWS_STATUS.DRAFT) {
      pillClasses = 'bg-secondary-fixed text-secondary';
      dotClasses = 'bg-secondary';
      label = APP_TEXT.ADMIN_NEWS.STATUS_DRAFT;
    }

    return (
      <Dropdown
        trigger={['click']}
        menu={{
          items: [
            {
              key: String(NEWS_STATUS.PUBLISHED),
              label: APP_TEXT.ADMIN_NEWS.STATUS_PUBLISHED,
              onClick: () => void handleQuickStatusChange(record, NEWS_STATUS.PUBLISHED),
            },
            {
              key: String(NEWS_STATUS.DRAFT),
              label: APP_TEXT.ADMIN_NEWS.STATUS_DRAFT,
              onClick: () => void handleQuickStatusChange(record, NEWS_STATUS.DRAFT),
            },
            {
              key: String(NEWS_STATUS.HIDDEN),
              label: APP_TEXT.ADMIN_NEWS.STATUS_HIDDEN,
              onClick: () => void handleQuickStatusChange(record, NEWS_STATUS.HIDDEN),
            },
          ],
        }}
      >
        <Button
          type="text"
          size="small"
          className={`inline-flex! items-center! gap-1.5! px-3! py-1! h-auto! rounded-full! text-xs! font-bold! border-0! transition-opacity hover:opacity-85 ${pillClasses}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClasses}`} />
          <span>{label}</span>
        </Button>
      </Dropdown>
    );
  };

  const columns: ColumnsType<NewsArticle> = [
    {
      title: APP_TEXT.ADMIN_NEWS.COL_ARTICLE,
      key: 'article',
      width: 340,
      render: (_val, record) => (
        <div className="flex items-center gap-3.5">
          <div className="relative w-16 h-12 rounded-lg overflow-hidden border border-outline-variant/50 bg-surface-container flex items-center justify-center shrink-0">
            {record.thumbnailUrl ? (
              <Image
                src={record.thumbnailUrl}
                alt={record.title}
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <FileText className="w-5 h-5 text-primary/50" />
            )}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm text-on-surface line-clamp-2 leading-snug">
              {record.title}
            </p>
            <p className="text-xs text-outline mt-0.5">
              {APP_TEXT.ADMIN_NEWS.ID_PREFIX_LABEL} {record.articleCode}
            </p>
          </div>
        </div>
      ),
    },
    {
      title: APP_TEXT.ADMIN_NEWS.COL_CATEGORY,
      key: 'category',
      width: 170,
      render: (_val, record) => (
        <span className="inline-block px-3 py-1 rounded-lg bg-primary-fixed/70 text-primary text-xs font-semibold leading-snug">
          {record.categoryName}
        </span>
      ),
    },
    {
      title: APP_TEXT.ADMIN_NEWS.COL_AUTHOR,
      dataIndex: 'authorName',
      key: 'authorName',
      width: 150,
      render: (name: string) => (
        <span className="text-sm font-medium text-on-surface">{name}</span>
      ),
    },
    {
      title: APP_TEXT.ADMIN_NEWS.COL_DATE,
      key: 'publishedDate',
      width: 120,
      render: (_val, record) => (
        <span className="text-sm text-on-surface-variant">
          {formatNewsDate(record.publishedDate)}
        </span>
      ),
    },
    {
      title: APP_TEXT.ADMIN_NEWS.COL_VIEWS,
      key: 'viewCount',
      width: 100,
      align: 'right',
      render: (_val, record) => (
        <span className="font-bold text-sm text-on-surface">
          {formatViewCount(record.viewCount)}
        </span>
      ),
    },
    {
      title: APP_TEXT.ADMIN_NEWS.COL_STATUS,
      key: 'status',
      width: 135,
      render: (_val, record) => renderStatusPill(record),
    },
    {
      title: APP_TEXT.ADMIN_NEWS.COL_ACTIONS,
      key: 'actions',
      width: 125,
      align: 'right',
      render: (_val, record) => (
        <div className="inline-flex items-center gap-1">
          <Tooltip title={APP_TEXT.ADMIN_NEWS.ACTION_VIEW}>
            <Button
              type="text"
              size="small"
              icon={<Eye className="w-4 h-4 text-on-surface-variant" />}
              onClick={() => setPreviewArticleId(record.id)}
            />
          </Tooltip>
          <Tooltip title={APP_TEXT.ADMIN_NEWS.ACTION_EDIT}>
            <Button
              type="text"
              size="small"
              icon={<Pencil className="w-4 h-4 text-on-surface-variant" />}
              onClick={() => {
                setEditingArticleId(record.id);
                setIsFormOpen(true);
              }}
            />
          </Tooltip>
          <Tooltip title={APP_TEXT.ADMIN_NEWS.ACTION_DELETE}>
            <Button
              type="text"
              size="small"
              danger
              icon={<Trash2 className="w-4 h-4" />}
              onClick={() => handleDelete(record)}
            />
          </Tooltip>
        </div>
      ),
    },
  ];

  const startRange = totalItems === 0 ? 0 : page * size + 1;
  const endRange = Math.min((page + 1) * size, totalItems);
  const paginationSummary = APP_TEXT.ADMIN_NEWS.SHOWING_PAGINATION
    .replace('{start}', String(startRange))
    .replace('{end}', String(endRange))
    .replace('{total}', String(totalItems));

  return (
    <div className="space-y-6">
      {/* Top Page Title & Primary Create Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
          {APP_TEXT.ADMIN_NEWS.PAGE_TITLE}
        </h1>
        <Button
          type="primary"
          size="large"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => {
            setEditingArticleId(null);
            setIsFormOpen(true);
          }}
          className="rounded-xl! font-bold! h-11! px-5! shadow-sm flex items-center justify-center gap-1.5"
        >
          {APP_TEXT.ADMIN_NEWS.BTN_CREATE}
        </Button>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {/* Card 1: Total Articles */}
        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/50 p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs sm:text-sm font-medium text-on-surface-variant mb-1.5">
                {APP_TEXT.ADMIN_NEWS.STAT_TOTAL_TITLE}
              </p>
              <div className="text-3xl font-extrabold text-on-surface">
                {loadingStats ? (
                  <Skeleton.Input active size="small" />
                ) : (
                  formatViewCount(stats?.totalArticles)
                )}
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-primary-fixed text-primary flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs font-semibold text-tertiary inline-flex items-center gap-1 mt-3">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>
              {APP_TEXT.ADMIN_NEWS.STAT_TOTAL_TREND.replace(
                '{count}',
                String(stats?.newArticlesThisMonth ?? 0)
              )}
            </span>
          </p>
        </div>

        {/* Card 2: Published */}
        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/50 p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs sm:text-sm font-medium text-on-surface-variant mb-1.5">
                {APP_TEXT.ADMIN_NEWS.STAT_PUBLISHED_TITLE}
              </p>
              <div className="text-3xl font-extrabold text-on-surface">
                {loadingStats ? (
                  <Skeleton.Input active size="small" />
                ) : (
                  formatViewCount(stats?.publishedArticles)
                )}
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-tertiary-fixed/70 text-tertiary flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs text-outline mt-3">
            {APP_TEXT.ADMIN_NEWS.STAT_PUBLISHED_DESC.replace(
              '{percent}',
              String(stats?.publishedPercentage ?? 0)
            )}
          </p>
        </div>

        {/* Card 3: Drafts */}
        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/50 p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs sm:text-sm font-medium text-on-surface-variant mb-1.5">
                {APP_TEXT.ADMIN_NEWS.STAT_DRAFT_TITLE}
              </p>
              <div className="text-3xl font-extrabold text-on-surface">
                {loadingStats ? (
                  <Skeleton.Input active size="small" />
                ) : (
                  formatViewCount(stats?.draftArticles)
                )}
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-secondary-fixed text-secondary flex items-center justify-center shrink-0">
              <FileEdit className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs font-medium text-secondary mt-3">
            {APP_TEXT.ADMIN_NEWS.STAT_DRAFT_DESC}
          </p>
        </div>

        {/* Card 4: Total Views */}
        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/50 p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs sm:text-sm font-medium text-on-surface-variant mb-1.5">
                {APP_TEXT.ADMIN_NEWS.STAT_VIEWS_TITLE}
              </p>
              <div className="text-3xl font-extrabold text-on-surface">
                {loadingStats ? (
                  <Skeleton.Input active size="small" />
                ) : (
                  formatViewCount(stats?.totalViews)
                )}
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-primary-fixed text-primary flex items-center justify-center shrink-0">
              <Eye className="w-5 h-5" />
            </div>
          </div>
          <p className="text-xs font-semibold text-tertiary inline-flex items-center gap-1 mt-3">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{APP_TEXT.ADMIN_NEWS.STAT_VIEWS_TREND}</span>
          </p>
        </div>
      </div>

      {/* Filter Toolbar Card */}
      <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/50 p-4 shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        <Input
          size="large"
          allowClear
          value={keyword}
          onChange={(e) => {
            setLoadingTable(true);
            setKeyword(e.target.value);
            setPage(0);
          }}
          prefix={<Search className="w-4 h-4 text-outline mr-1" />}
          placeholder={APP_TEXT.ADMIN_NEWS.SEARCH_PLACEHOLDER}
          className="flex-1 rounded-xl!"
        />

        <Select
          size="large"
          allowClear
          placeholder={APP_TEXT.ADMIN_NEWS.FILTER_ALL_CATEGORIES}
          value={categoryId}
          onChange={(val) => {
            setLoadingTable(true);
            setCategoryId(val);
            setPage(0);
          }}
          className="lg:w-56"
          options={categories.map((cat) => ({
            value: cat.id,
            label: cat.name,
          }))}
        />

        <Select
          size="large"
          allowClear
          placeholder={APP_TEXT.ADMIN_NEWS.FILTER_ALL_STATUS}
          value={statusFilter}
          onChange={(val) => {
            setLoadingTable(true);
            setStatusFilter(val);
            setPage(0);
          }}
          className="lg:w-48"
          options={[
            {
              value: NEWS_STATUS.PUBLISHED,
              label: APP_TEXT.ADMIN_NEWS.STATUS_PUBLISHED,
            },
            {
              value: NEWS_STATUS.DRAFT,
              label: APP_TEXT.ADMIN_NEWS.STATUS_DRAFT,
            },
            {
              value: NEWS_STATUS.HIDDEN,
              label: APP_TEXT.ADMIN_NEWS.STATUS_HIDDEN,
            },
          ]}
        />

        <Button
          size="large"
          icon={<FilterX className="w-4 h-4 text-primary" />}
          onClick={handleResetFilters}
          className="rounded-xl! font-semibold text-primary border-outline-variant/80 flex items-center justify-center gap-1.5 shrink-0"
        >
          {APP_TEXT.ADMIN_NEWS.BTN_RESET_FILTER}
        </Button>
      </div>

      {/* Articles Table Card */}
      <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/50 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <Table<NewsArticle>
            columns={columns}
            dataSource={articles}
            rowKey="id"
            loading={loadingTable}
            pagination={false}
            locale={{ emptyText: APP_TEXT.ADMIN_NEWS.EMPTY_ARTICLES }}
          />
        </div>

        {/* Custom Footer Bar matching Screenshot 3 */}
        <div className="px-6 py-4 border-t border-outline-variant/40 flex flex-col sm:flex-row items-center justify-between gap-4 bg-surface-container-lowest">
          <span className="text-xs sm:text-sm text-on-surface-variant font-medium">
            {paginationSummary}
          </span>
          <Pagination
            current={page + 1}
            pageSize={size}
            total={totalItems}
            showSizeChanger={false}
            onChange={(nextPage, nextSize) => {
              setLoadingTable(true);
              setPage(nextPage - 1);
              setSize(nextSize);
            }}
          />
        </div>
      </div>

      {/* Create / Edit Modal */}
      <NewsFormModal
        isOpen={isFormOpen}
        articleId={editingArticleId}
        categories={categories}
        onCategoriesChange={setCategories}
        onClose={() => setIsFormOpen(false)}
        onSuccess={triggerReload}
      />

      {/* Preview Modal */}
      <NewsPreviewModal
        isOpen={Boolean(previewArticleId)}
        articleId={previewArticleId}
        onClose={() => setPreviewArticleId(null)}
      />
    </div>
  );
}
