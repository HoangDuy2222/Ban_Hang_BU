'use client';

import React, { useState, useEffect } from 'react';
import { CheckCircle2, Star, ShoppingCart, MessageSquare, Truck, ShieldCheck, Timer, Gift } from 'lucide-react';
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
import { useCountdown } from '@/hooks/use-countdown';
import type { Promotion } from '@/types/promotion';

const PromotionItem = ({ promo }: { promo: Promotion }) => {
  const { h, m, s, done } = useCountdown(promo.endDate || null);

  if (done && promo.endDate) {
    return null;
  }

  const formatTime = () => {
    if (!promo.endDate) return 'Đang diễn ra';
    const hours = String(h).padStart(2, '0');
    const minutes = String(m).padStart(2, '0');
    const seconds = String(s).padStart(2, '0');
    return `Còn ${hours}:${minutes}:${seconds}`;
  };

  return (
    <div className="flex items-center gap-4 bg-orange-50/50 dark:bg-orange-950/10 border border-orange-200 dark:border-orange-900/30 rounded-xl p-3 shadow-sm hover:shadow-md transition-all duration-200">
      {/* Left side: Image or Gift Icon */}
      {promo.image ? (
        <div className="w-20 h-20 shrink-0 rounded-lg overflow-hidden border border-orange-200 dark:border-orange-900/20 bg-white relative shadow-inner">
          <img
            src={promo.image}
            alt={promo.name}
            className="object-cover w-full h-full"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
      ) : (
        <div className="w-20 h-20 shrink-0 rounded-lg bg-orange-100 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900/30 flex items-center justify-center shadow-inner">
          <Gift className="w-10 h-10 text-orange-500" />
        </div>
      )}

      {/* Right side: Details */}
      <div className="flex-1 min-w-0 space-y-1">
        <h4 className="font-extrabold text-sm text-on-surface line-clamp-1">{promo.name}</h4>
        <p className="text-xs text-on-surface-variant line-clamp-2 leading-tight">
          {promo.description || 'Ưu đãi đặc biệt dành riêng cho sản phẩm này.'}
        </p>
        <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
          <span className="text-red-500 font-extrabold text-sm">
            Giảm {promo.promotionValue}%
          </span>
          {promo.endDate && (
            <span className="bg-red-500/10 text-red-600 font-bold text-[11px] px-2 py-0.5 rounded-full border border-red-500/15 flex items-center gap-1 animate-pulse">
              <Timer className="w-3 h-3 shrink-0" />
              {formatTime()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
interface ProductInfoProps {
  product: Product;
}

export const ProductInfo = ({ product }: ProductInfoProps) => {
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [messageApi, contextHolder] = message.useMessage();
  const router = useRouter();
  const [quantity, setQuantity] = useState<number>(1);
  const [activePromotions, setActivePromotions] = useState<Promotion[]>([]);

  useEffect(() => {
    // Avoid synchronous state updates inside effect to satisfy strict linter
    const timer = setTimeout(() => {
      setMounted(true);
      setActivePromotions(product.promotions || []);
    }, 0);

    void Promise.resolve().then(() => {
      setUser(authService.getUser());
    });

    return () => clearTimeout(timer);
  }, [product]);

  if (!mounted) {
    return (
      <div className="lg:col-span-5 flex flex-col gap-lg animate-pulse">
        <div className="h-6 bg-surface-container rounded w-1/4" />
        <div className="h-10 bg-surface-container rounded w-3/4" />
        <div className="h-4 bg-surface-container rounded w-1/2" />
        <div className="h-48 bg-surface-container rounded-xl w-full" />
      </div>
    );
  }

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
    const detail = {
      id: product.id,
      name: product.name,
      sku: product.sku || '',
      price: product.promotionPrice ?? product.price,
      imageUrl: product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : ''
    };
    window.dispatchEvent(new CustomEvent('pharmaflow_trigger_chat_product', { detail }));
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

        {/* Promotion Section */}
        {activePromotions.length > 0 && (
          <div className="space-y-2">
            <p className="text-on-surface font-extrabold text-xs flex items-center gap-2 text-orange-500 uppercase tracking-wider">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
              </span>
              Khuyến mãi đặc biệt dành cho bạn
            </p>
            <div className="space-y-3">
              {activePromotions.map((promo) => (
                <PromotionItem key={promo.idPromotion} promo={promo} />
              ))}
            </div>
          </div>
        )}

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
                {product.priceTiers.map((tier, idx) => {
                  const qtyRange = tier.maxQuantity
                    ? `${tier.minQuantity} - ${tier.maxQuantity}`
                    : `${tier.minQuantity}+`;
                  const isCurrent =
                    quantity >= tier.minQuantity &&
                    (!tier.maxQuantity || quantity <= tier.maxQuantity);

                  return (
                    <div
                      key={`${tier.priceType}_${tier.minQuantity}_${idx}`}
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
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-sm w-full">
              <div className="flex items-center h-12 w-full sm:w-auto shrink-0">
                <InputNumber
                  size="large"
                  min={1}
                  max={product.quantity}
                  mode="spinner"
                  value={quantity}
                  onChange={(value) => {
                    setQuantity(value as number);
                  }}
                  onStep={(value) => {
                    setQuantity(Number(value));
                  }}
                  onBlur={(e) => {
                    const valStr = e.target.value.replace(/\D/g, '');
                    const val = valStr ? parseInt(valStr, 10) : 1;
                    setQuantity(val);
                  }}
                  onPressEnter={(e) => {
                    (e.target as HTMLInputElement).blur();
                  }}
                  className="w-full! sm:w-36! lg:w-48! h-full flex items-center text-base sm:text-lg font-bold"
                />
              </div>
              <Button
                type="primary"
                size="large"
                onClick={handleAddToCart}
                className="w-full sm:flex-1 h-12 font-bold flex items-center justify-center gap-sm bg-primary text-on-primary hover:opacity-90 shadow-sm border-none"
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
