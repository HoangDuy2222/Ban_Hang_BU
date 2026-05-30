import React from 'react';
import { Header } from '@/components/shared/header';
import { AuthFooter } from '@/components/shared/auth-footer';
import { SearchContent } from '@/components/features/search/search-content';

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const resolvedParams = await searchParams;
  return (
    <div className="flex flex-col min-h-screen bg-surface-container-low">
      <Header />
      <main className="flex-1 w-full">
        <SearchContent keyword={resolvedParams.q} />
      </main>
      <AuthFooter />
    </div>
  );
}
