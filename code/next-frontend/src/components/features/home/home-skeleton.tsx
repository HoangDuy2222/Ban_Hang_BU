import React from 'react';
import { Skeleton } from 'antd';

export function HomeSkeleton() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-12 space-y-10">
      <Skeleton active className="!h-48 sm:!h-64 !rounded-2xl" paragraph={false} title={{ width: '100%' }} />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} active paragraph={false} className="!h-28 !rounded-xl" />
        ))}
      </div>
      <Skeleton active paragraph={{ rows: 8 }} />
    </div>
  );
}
