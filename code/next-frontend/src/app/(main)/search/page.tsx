import React from 'react';
import { SearchContent } from '@/components/features/search/search-content';

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const resolvedParams = await searchParams;
  return (
    <main className="flex-1 w-full">
      <SearchContent keyword={resolvedParams.q} />
    </main>
  );
}
