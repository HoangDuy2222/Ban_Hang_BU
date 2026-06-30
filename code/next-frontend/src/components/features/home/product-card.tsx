'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Star } from 'lucide-react';
import { Button } from 'antd';
import type { Product } from '@/types/product';
import { APP_TEXT } from '@/constants/text';
import { discountPercent, formatVnd, productHref } from '@/utils/format';
import { ASSETS } from '@/constants/assets';
import { ratingSummary } from '@/utils/text-utils';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (productId: number, productName: string) => Promise<void> | void;
  imageSizes?: string;
}

export function ProductCard({
  product,
  onAddToCart,
  imageSizes = "(max-width: 768px) 280px, 33vw"
}: ProductCardProps) {
  const [adding, setAdding] = useState(false);
  const salePrice = product.promotionPrice ?? product.price;
  const discount = discountPercent(product.price, product.promotionPrice);

  const handleAddClick = async () => {
    if (!onAddToCart || adding) return;
    setAdding(true);
    try {
      await onAddToCart(product.id, product.name);
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="flex flex-col h-full bg-surface-container-lowest border border-outline-variant/60 rounded-xl overflow-hidden hover:shadow-2xl hover:shadow-primary/20 hover:-translate-y-2 hover:border-primary/50 transform transition-all group duration-300 z-10 hover:z-20 relative">
      <Link href={productHref(product.slug)} className="block">
        <div className="relative aspect-[4/3] w-full bg-surface-container overflow-hidden">
          <Image
            src={product.imageUrl || ASSETS.LOGO}
            alt={product.name}
            fill
            sizes={imageSizes}
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            referrerPolicy="no-referrer"
          />
          {discount && (
            <span className="absolute top-3 left-3 bg-orange text-on-primary px-2 py-0.5 rounded text-xs font-bold shadow-sm">
              {discount}
            </span>
          )}
        </div>
      </Link>
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1">
          <span className="text-[11px] font-bold text-primary uppercase tracking-wider line-clamp-1">
            {product.categoryName}
          </span>
          <Link href={productHref(product.slug)} className="block">
            {/* FIX CHÍNH: Thêm h-[40px] (hoặc h-10) để cố định khoảng trống cho 2 dòng chữ tiêu đề */}
            <h3
              className="font-semibold text-on-surface hover:text-primary transition-colors line-clamp-2 text-sm h-[40px] leading-5"
              title={product.name}
            >
              {product.name}
            </h3>
          </Link>
          <div className="flex items-center gap-1 text-xs text-secondary">
            <Star className="w-3.5 h-3.5 fill-current text-orange" />
            <span className="font-medium text-on-surface-variant">
              {ratingSummary(product.star, product.reviewCount)}
            </span>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-outline-variant/30">
          {/* FIX PHỤ: Thêm h-6 để khu vực hiển thị giá luôn có chiều cao bằng nhau kể cả khi không có giá sale */}
          <div className="flex flex-wrap items-baseline gap-2 h-6 overflow-hidden">
            <span className="text-price-lg font-bold text-primary">{formatVnd(salePrice)}</span>
            {product.promotionPrice && (
              <span className="text-xs text-outline line-through">{formatVnd(product.price)}</span>
            )}
          </div>
          <Button
            type="primary"
            loading={adding}
            onClick={handleAddClick}
            className="w-full hover:bg-primary-container text-on-primary font-semibold h-9 shadow-sm border-none"
          >
            {APP_TEXT.PRODUCT.ADD_TO_CART}
          </Button>
        </div>
      </div>
    </article>
  );
}