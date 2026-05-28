'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import Image from 'next/image';
import type { Product } from '@/types/product';
import { APP_TEXT } from '@/constants/text';

interface ProductDetailsTabProps {
  product: Product;
}

const LINE_HEIGHT_PX = 28; // ~text-body-lg leading-relaxed
const COLLAPSED_LINES = 15;

export const ProductDetailsTab = ({ product }: ProductDetailsTabProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);
  const textRef = useRef<HTMLDivElement>(null); // Chuyển sang HTMLDivElement

  useEffect(() => {
    if (textRef.current) {
      const fullHeight = textRef.current.scrollHeight;
      setIsClamped(fullHeight > LINE_HEIGHT_PX * COLLAPSED_LINES);
    }
  }, [product.detail]);

  return (
    <div className="mt-xl">
      {/* Tab Simulation Header */}
      <div className="border-b border-outline-variant mb-lg flex gap-md">
        <span className="text-primary font-bold text-body-md border-b-2 border-primary pb-sm cursor-pointer transition-all">
          {APP_TEXT.PRODUCT.PRODUCT_DETAIL_TAB_LABEL}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl">
        {/* Left Side: Product Detailed Description */}
        <div className="lg:col-span-8 space-y-md">
          <h2 className="text-headline-sm font-bold text-on-surface">
            {APP_TEXT.PRODUCT.PRODUCT_DETAIL_TITLE} {product.name.split('(')[0].trim()}
          </h2>

          {product.detail && (
            <div className="space-y-sm">
              <div
                className="relative transition-all duration-300"
                style={!isExpanded && isClamped ? { maxHeight: `${LINE_HEIGHT_PX * COLLAPSED_LINES}px`, overflow: 'hidden' } : undefined}
              >
                {/* Thay p thành div để chứa các block span/strong chuẩn SEO và hợp lệ HTML */}
                <div
                  ref={textRef}
                  className="text-body-lg text-on-surface-variant leading-relaxed whitespace-pre-line"
                >
                  {product.detail.split('\n').map((line, index) => {
                    // Điều kiện xác định dòng tiêu đề: Kết thúc bằng dấu ":" hoặc viết hoa ngắn
                    const isHeader = line.trim().endsWith(':') || (line.trim().length > 0 && line.trim().length < 40 && !line.includes('.'));
                    
                    return (
                      <span key={index} className="block min-h-[1rem]">
                        {isHeader ? (
                          <strong className="text-on-surface font-bold block mt-sm first:mt-0">
                            {line}
                          </strong>
                        ) : (
                          line
                        )}
                      </span>
                    );
                  })}
                </div>

                {/* Gradient fade at bottom when collapsed (use theme token instead of hard-coded color) */}
                {!isExpanded && isClamped && (
                  <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-surface to-transparent pointer-events-none" />
                )}
              </div>

              {/* Toggle button — only shown if text is long enough; centered under text */}
              {isClamped && (
                <div className="flex justify-center">
                  <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="text-primary font-semibold text-body-md hover:opacity-80 inline-flex items-center gap-xs transition-all focus:outline-none"
                  >
                    {isExpanded ? (
                      <>
                        {APP_TEXT.PRODUCT.COLLAPSE} <ChevronUp className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        {APP_TEXT.PRODUCT.VIEW_MORE} <ChevronDown className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Side: Advertisement Image */}
        <div className="lg:col-span-4 mt-md lg:mt-0">
          <div className="sticky top-24 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 group">
            <Image
              src={APP_TEXT.PRODUCT.AD_BANNER_SRC}
              alt={APP_TEXT.PRODUCT.AD_BANNER_ALT}
              width={600}
              height={750}
              className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
              priority
            />
          </div>
        </div>
      </div>
    </div>
  );
};
