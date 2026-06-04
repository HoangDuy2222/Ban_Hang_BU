import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { Header } from '@/components/shared/header';
import { AuthFooter } from '@/components/shared/auth-footer';
import { ProductGallery } from '@/components/features/product/product-gallery';
import { ProductInfo } from '@/components/features/product/product-info';
import { ProductDetailsTab } from '@/components/features/product/product-details-tab';
import { RelatedProducts } from '@/components/features/product/related-products';
import { ReviewsSection } from '@/components/features/product/reviews-section';
import { APP_TEXT } from '@/constants/text';
import { ROUTES } from '@/constants/routes';
import { productService } from '@/services/product-service';
import { normalizeSlug } from '@/utils/text-utils';
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const product = await productService.getProductBySlug(resolvedParams.slug);

  if (!product) {
    notFound();
  }

  const categories = await productService.getCategories();
  const activeCategory = categories.find(c => c.id === product.categoryId);
  const parentCategory = activeCategory?.parentId ? categories.find(c => c.id === activeCategory.parentId) : null;

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-12">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-xs text-on-surface-variant text-label-md mb-lg flex-wrap">
          <Link className="hover:text-primary" href={ROUTES.HOME}>
            {APP_TEXT.BREADCRUMB.HOME}
          </Link>
          <ChevronRight className="w-4 h-4 shrink-0" />
          {parentCategory && (
            <>
              <Link className="hover:text-primary" href={`${ROUTES.DEFAULT_CATEGORIES_SLUG}/${normalizeSlug(parentCategory.slug)}`}>
                {parentCategory.name}
              </Link>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </>
          )}
          <Link 
            className="hover:text-primary" 
            href={parentCategory ? `${ROUTES.DEFAULT_CATEGORIES_SLUG}/${normalizeSlug(parentCategory.slug)}/${normalizeSlug(activeCategory?.slug || '')}` : `${ROUTES.DEFAULT_CATEGORIES_SLUG}/${normalizeSlug(activeCategory?.slug || '')}`}
          >
            {product.categoryName}
          </Link>
          <ChevronRight className="w-4 h-4 shrink-0" />
          <span className="text-on-surface font-semibold line-clamp-1">{product.name}</span>
        </nav>

        {/* Gallery and Purchase Info */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-xl">
          {/* <ProductGallery imageUrls={product.imageUrls ?? []} /> */}
          <ProductGallery imageUrls={product.imageUrls?.length ? product.imageUrls : ['/img/logo.png']} />
          <ProductInfo product={product} />
        </div>

        {/* Details & Indications Collapsible */}
        <ProductDetailsTab product={product} />

        {/* Related Products list */}
        <RelatedProducts products={product.relatedProducts} excludeSlug={product.slug} />

        {/* Dynamic Reviews Section */}
        <ReviewsSection />
      </main>

      <AuthFooter />
    </div>
  );
}

