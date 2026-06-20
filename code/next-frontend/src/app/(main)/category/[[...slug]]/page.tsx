import { CategoryContent } from '@/components/features/category/category-content';

export default async function CategoryPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const resolvedParams = await params;
  return (
    <main className="flex-1 w-full">
      <CategoryContent slugs={resolvedParams.slug} />
    </main>
  );
}
