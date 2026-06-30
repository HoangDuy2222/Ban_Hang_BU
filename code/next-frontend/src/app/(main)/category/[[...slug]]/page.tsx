import { CategoryContent } from '@/components/features/category/category-content';
import { ASSETS } from '@/constants/assets';
import Image from 'next/image';

export default async function CategoryPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const resolvedParams = await params;
  return (
    <main className="flex-1 w-full relative">
      {/* Background Image */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Image
          src={ASSETS.BG_CATEGORY1}
          alt="Category Background"
          fill
          className="object-cover opacity-40 mix-blend-overlay"
          unoptimized
        />
      </div>

      <div className="relative z-10">
        <CategoryContent slugs={resolvedParams.slug} />
      </div>
    </main>
  );
}
