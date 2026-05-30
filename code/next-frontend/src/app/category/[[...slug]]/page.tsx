import { CategoryContent } from '@/components/features/category/category-content';
import { Header } from '@/components/shared/header';
import { AuthFooter } from '@/components/shared/auth-footer';

export default async function CategoryPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const resolvedParams = await params;
  return (
    <div className="flex flex-col min-h-screen bg-surface-container-low">
      <Header />
      <main className="flex-1 w-full">
        <CategoryContent slugs={resolvedParams.slug} />
      </main>
      <AuthFooter />
    </div>
  );
}
