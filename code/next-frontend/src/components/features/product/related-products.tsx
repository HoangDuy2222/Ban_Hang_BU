import React from 'react';
import { APP_TEXT } from '@/constants/text';
import { ProductCard } from '@/components/features/home/product-card';
import type { Product } from '@/types/product';

interface RelatedProductsProps {
  products?: Product[];
  excludeSlug?: string;
  limit?: number;
  onAddToCart?: (productId: number, productName: string) => Promise<void> | void;
}

export const RelatedProducts = ({ products = [], excludeSlug = '', limit = 5, onAddToCart }: RelatedProductsProps) => {
  const list = products.filter((p) => p.slug !== excludeSlug && p.status === 1);
  const items = list.slice(0, limit);

  if (items.length === 0) return null;

  return (
    <div className="mt-xl border-t border-outline-variant pt-lg">
      <h2 className="text-primary text-headline-sm font-bold text-on-surface mb-lg">
        {APP_TEXT.PRODUCT.RELATED_PRODUCTS}
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-md">
        {items.map((product, idx) => (
          <ProductCard
            key={`related-${product.id}-${idx}`}
            product={product}
            onAddToCart={onAddToCart}
            imageSizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 20vw"
          />
        ))}
      </div>
    </div>
  );
};
