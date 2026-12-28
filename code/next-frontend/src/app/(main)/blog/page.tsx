import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Skeleton } from 'antd';
import { APP_TEXT } from '@/constants/text';
import NewsListView from '@/components/features/news/news-list-view';

export const metadata: Metadata = {
  title: APP_TEXT.NEWS.PAGE_TITLE_META,
  description: APP_TEXT.NEWS.PAGE_DESC_META,
};

export default function BlogPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <Skeleton active paragraph={{ rows: 8 }} />
        </div>
      }
    >
      <NewsListView />
    </Suspense>
  );
}
