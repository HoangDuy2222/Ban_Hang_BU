import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Header } from '@/components/layout/header';
import { AuthFooter } from '@/components/shared/auth-footer';
import { ProductGallery } from '@/components/features/product/product-gallery';
import { ProductInfo } from '@/components/features/product/product-info';
import { ProductDetailsTab } from '@/components/features/product/product-details-tab';
import { RelatedProducts } from '@/components/features/product/related-products';
import { APP_TEXT } from '@/constants/text';

export default function AugmentinProductPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-lg py-xl">
        <nav className="flex items-center gap-xs text-on-surface-variant text-label-md mb-lg">
          <a className="hover:text-primary" href="/">{APP_TEXT.BREADCRUMB.HOME}</a>
          <ChevronRight className="w-4 h-4" />
          <a className="hover:text-primary" href="#">{APP_TEXT.BREADCRUMB.MEDICINES}</a>
          <ChevronRight className="w-4 h-4" />
          <span className="text-on-surface font-semibold">Augmentin 625mg</span>
        </nav>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl">
          <ProductGallery />
          <ProductInfo />
        </div>
        
        <ProductDetailsTab />
        <RelatedProducts />
      </main>

      <AuthFooter/>
    </div>
  );
}
