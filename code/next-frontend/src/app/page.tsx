import React, { Suspense } from 'react';
import { Header } from '@/components/shared/header';
import { AuthFooter } from '@/components/shared/auth-footer';
import { HomeContent } from '@/components/features/home/home-content';
import { HomeSkeleton } from '@/components/features/home/home-skeleton';
import { ASSETS } from '@/constants/assets';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-surface-container-low">
      <Header />
      <main className="flex-1 w-full relative">
        {/* Background Image Layer with Blur */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat bg-fixed"
          style={{ backgroundImage: `url('${ASSETS.BG_HOME}')` }}
        />
        <div className="relative z-10">
          <Suspense fallback={<HomeSkeleton />}>
            <HomeContent />
          </Suspense>
        </div>
      </main>
      <AuthFooter />
    </div>
  );
}
