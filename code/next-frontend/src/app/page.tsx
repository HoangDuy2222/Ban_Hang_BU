import React, { Suspense } from 'react';
import { Header } from '@/components/shared/header';
import { AuthFooter } from '@/components/shared/auth-footer';
import { HomeContent } from '@/components/features/home/home-content';
import { HomeSkeleton } from '@/components/features/home/home-skeleton';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-surface-container-low">
      <Header />
      <main className="flex-1 w-full">
        <Suspense fallback={<HomeSkeleton />}>
          <HomeContent />
        </Suspense>
      </main>
      <AuthFooter />
    </div>
  );
}
