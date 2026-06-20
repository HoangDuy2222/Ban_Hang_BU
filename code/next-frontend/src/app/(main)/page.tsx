import React, { Suspense } from 'react';
import { HomeContent } from '@/components/features/home/home-content';
import { HomeSkeleton } from '@/components/features/home/home-skeleton';

export default function Home() {
  return (
    <main className="flex-1 w-full">
      <Suspense fallback={<HomeSkeleton />}>
        <HomeContent />
      </Suspense>
    </main>
  );
}
