'use client';

import React from 'react';
import { ProductCard } from '@/components/features/home/product-card';
import type { Product } from '@/types/product';

interface FlashSaleCardProps {
  product: Product;
  onAddToCart?: (productId: number, productName: string) => Promise<void> | void;
}

export function FlashSaleCard({ product, onAddToCart }: FlashSaleCardProps) {
  return (
    <div className="min-w-[260px] sm:min-w-0 snap-start shrink-0 sm:shrink">
      <ProductCard
        product={product}
        onAddToCart={onAddToCart}
        imageSizes="(max-width: 768px) 280px, 33vw"
      />
    </div>
  );
}