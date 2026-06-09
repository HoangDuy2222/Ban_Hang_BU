'use client';

import React, { useState, useEffect } from 'react';
import { CheckCircle2, Star, ShoppingCart, MessageSquare, Truck, ShieldCheck } from 'lucide-react';
import { Button, InputNumber, message } from 'antd';
import { useRouter } from 'next/navigation';
import { APP_TEXT } from '@/constants/text';
import { ROUTES } from '@/constants/routes';
import { authService } from '@/services/auth-service';
import { User } from '@/types/auth';
import type { Product } from '@/types/product';
import { discountPercent, formatVnd } from '@/utils/format';
import { reviewCount } from '@/utils/text-utils';
import { cartService } from '@/services/cart-service';
interface ProductInfoProps {
  product: Product;
}

export const ProductInfo = ({ product }: ProductInfoProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [messageApi, contextHolder] = message.useMessage();
  const router = useRouter();
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    void Promise.resolve().then(() => {
      setUser(authService.getUser());
    });
  }, []);

  // Price calculation based on tiers
  const getAppliedPrice = () => {
    const basePrice = product.promotionPrice ?? product.price;
    const tiers = product.priceTiers ?? [];
    const sortedTiers = [...tiers].sort((a, b) => b.minQuantity - a.minQuantity);
    for (const tier of sortedTiers) {
      if (quantity >= tier.minQuantity) {
        return tier.sellingPrice;
      }
    }
    return basePrice;
  };

  const currentPrice = getAppliedPrice();
  const discountPct = discountPercent(product.price, currentPrice)?.replace('-', '');

  const handleAddToCart = async () => {
    if (!user) {
      messageApi.warning(APP_TEXT.HOME.LOGIN_TO_CART);
      router.push(ROUTES.LOGIN);
    } else {
      try {
        await cartService.addToCart(product.id, quantity);
        messageApi.success(
          APP_TEXT.PRODUCT.ADD_TO_CART_TEMPLATE
            .replace('{quantity}', String(quantity))
            .replace('{name}', product.name)
        );
      } catch (error) {
        messageApi.error(APP_TEXT.CART.ERROR_ADD);
      }
    }
  };

  const handleChatSupport = () => {
    messageApi.info(APP_TEXT.PRODUCT.CHAT_CONNECTING);
  };

  return (
    <>
      {contextHolder}
      <div className="lg:col-span-5 flex flex-col gap-lg">

        {/* Badge and Title */}
        <div className="space-y-sm">
          <div className="flex items-center gap-sm flex-wrap">
            {product.categoryName && (
              <span className="bg-primary/10 text-primary px-sm py-xs rounded text-label-md font-bold uppercase tracking-wider">
                {product.categoryName}
              </span>
            )}
            <span className="text-tertiary font-label-md flex items-center gap-xs">
              <CheckCircle2 className="w-4 h-4" />
              {APP_TEXT.PRODUCT.IN_STOCK} ({product.quantity.toLocaleString("vi-VN")} {product.unitName})
            </span>
          </div>
          <h1 className="text-headline-md font-bold text-on-surface leading-tight">{product.name}</h1>

          {/* Rating, Reviews, SKU */}
          <div className="flex items-center gap-md flex-wrap text-body-md text-on-surface-variant">
            <div className="flex items-center text-orange">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star key={star} className={`w-4 h-4 fill-current ${star <= product.star ? '' : 'opacity-30'}`} />
              ))}
            </div>
            <span>{reviewCount(product.reviewCount ?? 0)}</span>
            {product.sku && (
              <>
                <span className="text-outline-variant">|</span>
                <span>
                  {APP_TEXT.PRODUCT.SKU} <span className="font-semibold text-on-surface">{product.sku}</span>
                </span>
              </>
            )}
          </div>

          {/* Description */}
          <div>
            <p className="text-body-lg text-on-surface-variant leading-relaxed">
              {product.description}
            </p>

          </div>

        </div>

        {/* Product Details */}
        <div className="grid grid-cols-2 gap-sm text-body-md border-b border-outline-variant pb-md">
          {product.origin && (
            <div>
              <span className="text-on-surface-variant">{APP_TEXT.PRODUCT.ORIGIN_LABEL} </span>
              <span className="font-semibold text-on-surface">{product.origin}</span>
            </div>
          )}
          {product.brand && (
            <div>
              <span className="text-on-surface-variant">{APP_TEXT.PRODUCT.BRAND_LABEL} </span>
              <span className="font-semibold text-on-surface">{product.brand}</span>
            </div>
          )}
          {product.unitName && (
            <div>
              <span className="text-on-surface-variant">{APP_TEXT.PRODUCT.UNIT_LABEL} </span>
              <span className="font-semibold text-on-surface">{product.unitName}</span>
            </div>
          )}

        </div>

        {/* Pricing Card */}
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md shadow-sm space-y-md">

          {/* Main Price */}
          <div className="flex justify-between items-end border-b border-outline-variant pb-sm gap-4 flex-wrap">
            <div>
              <p className="text-on-surface-variant text-label-md mb-xs">{APP_TEXT.PRODUCT.RETAIL_PRICE}</p>
              <p className="text-primary font-bold text-headline-sm">{formatVnd(currentPrice)}</p>
            </div>
            {discountPct && (
              <div className="text-right">
                <p className="text-on-surface-variant text-label-md mb-xs">{APP_TEXT.PRODUCT.SAVE_WHOLESALE}</p>
                <p className="text-secondary font-bold text-title-lg">{discountPct}</p>
              </div>
            )}
          </div>

          {/* Wholesale Tiers */}
          {product.priceTiers && product.priceTiers.length > 0 && (
            <div className="space-y-sm">
              <p className="text-on-surface font-semibold text-label-md">{APP_TEXT.PRODUCT.WHOLESALE_PRICING}</p>
              <div className="grid grid-cols-3 gap-xs">
                {product.priceTiers.map((tier) => {
                  const qtyRange = tier.maxQuantity
                    ? `${tier.minQuantity} - ${tier.maxQuantity}`
                    : `${tier.minQuantity}+`;
                  const isCurrent =
                    quantity >= tier.minQuantity &&
                    (!tier.maxQuantity || quantity <= tier.maxQuantity);

                  return (
                    <div
                      key={tier.priceType}
                      className={`rounded-lg p-sm border transition-all text-center ${isCurrent
                        ? 'bg-secondary-container/10 border-secondary ring-1 ring-secondary'
                        : 'bg-surface-container border-outline-variant hover:border-primary'
                        }`}
                    >
                      <p className={`text-label-md font-bold ${isCurrent ? 'text-secondary' : 'text-on-surface-variant'}`}>
                        {qtyRange} {APP_TEXT.PRODUCT.BOX}
                      </p>
                      <p className={`font-bold text-body-md ${isCurrent ? 'text-secondary' : 'text-on-surface'}`}>
                        {formatVnd(tier.sellingPrice)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-sm pt-sm">
            <div className="flex items-center gap-md">
              <div className="flex items-center border border-outline-variant rounded-lg overflow-hidden h-12">
                <button
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  className="px-md h-full bg-surface-container hover:bg-outline-variant/20 font-bold transition-colors"
                >
                  -
                </button>
                <InputNumber
                  min={1}
                  value={quantity}
                  onChange={(val) => setQuantity(val ? Math.max(1, val) : 1)}
                  controls={false}
                  className="w-16 h-full flex items-center justify-center font-bold text-lg [&_.ant-input-number-input]:text-center! border-none"
                />
                <button
                  onClick={() => setQuantity((prev) => prev + 1)}
                  className="px-md h-full bg-surface-container hover:bg-outline-variant/20 font-bold transition-colors"
                >
                  +
                </button>
              </div>
              <Button
                type="primary"
                size="large"
                onClick={handleAddToCart}
                className="flex-1 h-12 font-bold flex items-center justify-center gap-sm bg-primary text-on-primary hover:opacity-90 shadow-sm border-none"
              >
                <ShoppingCart className="w-5 h-5" />
                {APP_TEXT.PRODUCT.ADD_TO_CART}
              </Button>
            </div>

            <Button
              size="large"
              onClick={handleChatSupport}
              className="w-full h-12 text-primary border-primary font-bold hover:bg-primary/5 transition-all flex items-center justify-center gap-sm"
            >
              <MessageSquare className="w-5 h-5 text-primary" />
              {APP_TEXT.PRODUCT.CHAT_SUPPORT}
            </Button>
          </div>
        </div>

        {/* Quality Assurances */}
        <div className="grid grid-cols-2 gap-sm pt-xs border-t border-outline-variant">
          <div className="flex items-center gap-sm rounded-lg border border-outline-variant p-sm bg-surface-container">
            <Truck className="text-primary w-5 h-5 shrink-0" />
            <div>
              <p className="text-body-md font-bold text-on-surface">{APP_TEXT.PRODUCT.FAST_SHIPPING}</p>
              <p className="text-[10px] text-on-surface-variant">{APP_TEXT.PRODUCT.WITHIN_HOURS}</p>
            </div>
          </div>
          <div className="flex items-center gap-sm rounded-lg border border-outline-variant p-sm bg-surface-container">
            <ShieldCheck className="text-primary w-5 h-5 shrink-0" />
            <div>
              <p className="text-body-md font-bold text-on-surface">{APP_TEXT.PRODUCT.AUTHENTIC}</p>
              <p className="text-[10px] text-on-surface-variant">{APP_TEXT.PRODUCT.GPP_CERTIFIED}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
