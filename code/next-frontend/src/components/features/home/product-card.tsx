'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from 'antd';
import type { Product } from '@/types/product';
import { APP_TEXT } from '@/constants/text';
import { formatCompactVnd, productHref } from '@/utils/format';

interface ProductCardProps {
  product: Product;
  onAddToCart: (name: string) => void;
}

function wholesalePrice(product: Product): number | null {
  const tier = product.priceTiers?.[0]?.sellingPrice;
  if (tier) return tier;
  if (product.promotionPrice && product.promotionPrice > product.price * 2) {
    return product.promotionPrice;
  }
  return product.promotionPrice ?? null;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const wholesale = wholesalePrice(product);

  return (
    <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl overflow-hidden hover:shadow-lg hover:border-primary/50 transition-all flex flex-col h-full group">
      <Link
        href={productHref(product.slug)}
        className="relative aspect-square w-full bg-surface-container overflow-hidden p-4 flex items-center justify-center"
      >
        <Image
          src={product.imageUrl?.trim() || '/img/logo.png'}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-contain group-hover:scale-105 transition-transform duration-300 p-2"
        />
        <span className="absolute top-3 right-3 bg-primary/10 text-primary px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider z-10">
          {product.categoryName}
        </span>
      </Link>
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4 border-t border-outline-variant/30">
        <div className="space-y-2">
          <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider line-clamp-1">
            {product.categoryName}
          </span>
          <Link href={productHref(product.slug)}>
            <h3 className="font-bold text-base sm:text-lg text-on-surface hover:text-primary transition-colors line-clamp-2">
              {product.name}
            </h3>
          </Link>
        </div>
        <div className="space-y-3 pt-2 border-t border-outline-variant/40">
          <div className="grid grid-cols-2 gap-2 bg-surface-container-low p-3 rounded-xl border border-outline-variant/40 text-center">
            <div className="border-r border-outline-variant/40">
              <span className="block text-[10px] text-on-surface-variant uppercase font-medium">
                {APP_TEXT.PRODUCT.RETAIL_PRICE_SHORT}
              </span>
              <span className="font-bold text-on-surface text-sm sm:text-base">{formatCompactVnd(product.promotionPrice ?? product.price)}</span>
            </div>
            <div>
              <span className="block text-[10px] text-primary uppercase font-bold">
                {APP_TEXT.PRODUCT.WHOLESALE_PRICE_SHORT}
              </span>
              <span className="font-bold text-primary text-sm sm:text-base">
                {wholesale ? formatCompactVnd(wholesale) : APP_TEXT.PRODUCT.PRICE_UNAVAILABLE}
              </span>
            </div>
          </div>
          <Button
            type="default"
            onClick={() => onAddToCart(product.name)}
            className="w-full h-10 sm:h-11 text-primary border-primary font-bold hover:bg-primary hover:text-on-primary transition-colors shadow-sm"
          >
            {APP_TEXT.HOME.CHOOSE_VARIANT}
          </Button>
        </div>
      </div>
    </article>
  );
}
