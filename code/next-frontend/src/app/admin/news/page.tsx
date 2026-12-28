'use client';

import React from 'react';
import NewsOverview from '@/components/admin/news/news-overview';

export default function AdminNewsPage() {
  return (
    <div className="flex-1 p-4 sm:p-8 overflow-y-auto bg-background min-h-full">
      <div className="max-w-[1440px] mx-auto">
        <NewsOverview />
      </div>
    </div>
  );
}
