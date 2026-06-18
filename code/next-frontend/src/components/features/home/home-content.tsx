'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Zap, Flame, ArrowRight } from 'lucide-react';
import { Button, InputNumber, message, Progress, Tag, Alert, Spin } from 'antd';
import { useRouter, useSearchParams } from 'next/navigation';
import { authService } from '@/services/auth-service';
import { productService } from '@/services/product-service';
import { cartService } from '@/services/cart-service';
import { User } from '@/types/auth';
import type { Category, FeaturedHomeResponse, PriceTier, Product } from '@/types/product';
import { APP_TEXT } from '@/constants/text';
import { ROUTES, AUTH_EVENTS } from '@/constants/routes';
import { useCountdown } from '@/hooks/use-countdown';
import { HomeSkeleton } from '@/components/features/home/home-skeleton';
import { FlashSaleCard } from '@/components/features/home/flash-sale-card';
import { ProductCard } from '@/components/features/home/product-card';
import { formatVnd, productHref } from '@/utils/format';
import {
  addedToCart,
  normalizeSlug,
  soldLabel,
  viewMoreProducts,
  wholesaleTierRange,
} from '@/utils/text-utils';

const pad2 = (n: number) => String(n).padStart(2, '0');

function getCategoryPath(categories: Category[], id: number): string {
  const cat = categories.find((c) => c.id === id);
  if (!cat) return ROUTES.DEFAULT_CATEGORIES_SLUG;
  if (cat.parentId) {
    const parent = categories.find((c) => c.id === cat.parentId);
    if (parent) {
      return `/category/${normalizeSlug(parent.slug)}/${normalizeSlug(cat.slug)}`;
    }
  }
  return `/category/${normalizeSlug(cat.slug)}`;
}

function resolveWholesaleCategoryId(products: Product[]): number | null {
  const tally = new Map<number, number>();
  for (const product of products) {
    if (product.categoryId != null) {
      tally.set(product.categoryId, (tally.get(product.categoryId) ?? 0) + 1);
    }
  }
  let categoryId: number | null = null;
  let maxCount = 0;
  for (const [id, count] of tally) {
    if (count > maxCount) {
      maxCount = count;
      categoryId = id;
    }
  }
  return categoryId;
}

function WholesalePriceList({ tiers, retailPrice }: { tiers?: PriceTier[]; retailPrice: number }) {
  const sortedTiers = tiers?.length ? [...tiers].sort((a, b) => a.minQuantity - b.minQuantity) : [];

  return (
    <div className="space-y-2 pt-3 sm:pt-4 border-t border-on-primary/10 text-sm">
      {sortedTiers.length > 0 && (
        <p className="text-inverse-primary/80 text-xs font-semibold uppercase tracking-wide">
          {APP_TEXT.PRODUCT.WHOLESALE_PRICING}
        </p>
      )}
      {sortedTiers.map((tier, idx) => (
        <div key={`${tier.priceType}_${tier.minQuantity}_${idx}`} className="flex justify-between items-center gap-2">
          <span className="text-inverse-primary/90">
            {wholesaleTierRange(tier.minQuantity, tier.maxQuantity ?? undefined)} {APP_TEXT.PRODUCT.BOX}
          </span>
          <span className="font-bold text-success-green text-sm sm:text-base">
            {formatVnd(tier.sellingPrice)}
          </span>
        </div>
      ))}
      <div className="flex justify-between items-center gap-2 text-xs text-inverse-primary/80 pt-1 border-t border-on-primary/5">
        <span>{APP_TEXT.HOME.RETAIL_RECOMMENDED}</span>
        <span className="italic text-right">{formatVnd(retailPrice)}</span>
      </div>
    </div>
  );
}

function WholesaleAddRow({ onAdd }: { onAdd: (quantity: number) => void }) {
  const [quantity, setQuantity] = useState(10);
  return (
    <div className="flex flex-col sm:flex-row items-stretch gap-3 pt-2">
      <InputNumber
        min={1}
        value={quantity}
        onChange={(value) => setQuantity(typeof value === 'number' ? value : 1)}
        className="h-11 w-full sm:w-20 font-bold flex items-center justify-center bg-on-primary/20 border-on-primary/30 text-on-primary [&_.ant-input-number-input]:text-on-primary [&_.ant-input-number-input]:text-center"
      />
      <Button
        type="primary"
        onClick={() => onAdd(quantity)}
        className="flex-1 bg-primary hover:bg-primary-container text-on-primary font-bold h-11 shadow-md border-none"
      >
        {APP_TEXT.HOME.ADD_TO_BOX}
      </Button>
    </div>
  );
}

function wholesaleStatus(product: Product): { label: string; className: string } {
  if (product.quantity <= 0) {
    return { label: APP_TEXT.HOME.STATUS_OUT_OF_STOCK, className: 'bg-error' };
  }
  if (product.quantity < 20) {
    return { label: APP_TEXT.HOME.STATUS_PREORDER, className: 'bg-orange' };
  }
  if (product.promotionPrice) {
    return { label: APP_TEXT.HOME.STATUS_GOOD_PRICE, className: 'bg-primary-container' };
  }
  return { label: APP_TEXT.PRODUCT.IN_STOCK, className: 'bg-success-green' };
}

export const HomeContent = () => {
  const [user, setUser] = useState<User | null>(() => authService.getUser());
  const [home, setHome] = useState<FeaturedHomeResponse | null>(null);
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [catalogPage, setCatalogPage] = useState(1);
  const [catalogTotalPages, setCatalogTotalPages] = useState(1);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [messageApi, contextHolder] = message.useMessage();
  const router = useRouter();
  const countdown = useCountdown(home?.flashSaleEndsAt ?? null);
  const searchParams = useSearchParams();

  const checkAuth = useCallback(() => {
    setUser(authService.getUser());
  }, []);

  useEffect(() => {
    window.addEventListener(AUTH_EVENTS.AUTH_CHANGE, checkAuth);
    return () => window.removeEventListener(AUTH_EVENTS.AUTH_CHANGE, checkAuth);
  }, [checkAuth]);

  const loadCatalog = useCallback(
    async (page: number, categoryId: number | null, append: boolean) => {
      const data = await productService.getProducts({
        page,
        pageSize: 8,
        categoryId,
      });
      setCatalogProducts((prev) => (append ? [...prev, ...data.items] : data.items));
      setTotalProducts(data.total);
      setCatalogPage(data.page);
      setCatalogTotalPages(data.totalPages);
    },
    [],
  );

  const loadHome = useCallback(async () => {
    // await Promise.resolve();
    // setLoading(true);
    // setError(null);
    try {
      const featured = await productService.getFeaturedHome();
      setHome(featured);
      await loadCatalog(1, null, false);
      setSelectedCategoryId(null);
    } catch {
      setError(APP_TEXT.HOME.ERROR_LOAD_HOME);
    } finally {
      setLoading(false);
    }
  }, [loadCatalog]);

  useEffect(() => {
    const fetchInitialData = async () => {
      await loadHome();
    };

    fetchInitialData();
    // void loadHome();
  }, [loadHome]);

  const handleCategoryFilter = async (categoryId: number | null) => {
    setSelectedCategoryId(categoryId);
    setLoading(true);
    try {
      await loadCatalog(1, categoryId, false);
    } catch {
      messageApi.error(APP_TEXT.HOME.ERROR_FILTER_CATEGORY);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryClick = useCallback(
    (id: number) => {
      if (!home) return;
      const params = new URLSearchParams(searchParams.toString());
      params.delete('categoryId');
      params.delete('page');
      const path = getCategoryPath(home.categories, id);
      const qs = params.toString();
      router.push(`${path}${qs ? `?${qs}` : ''}`);
    },
    [home, searchParams, router],
  );

  const handleGoToHotDeals = useCallback(() => {
    router.push(ROUTES.DEFAULT_CATEGORIES_SLUG);
  }, [router]);

  const handleViewMoreWholesale = useCallback(() => {
    if (!home) return;
    const categoryId = resolveWholesaleCategoryId(home.wholesale);
    if (categoryId) {
      router.push(getCategoryPath(home.categories, categoryId));
      return;
    }
    router.push(ROUTES.DEFAULT_CATEGORIES_SLUG);
  }, [home, router]);

  const handleLoadMore = async () => {
    if (catalogPage >= catalogTotalPages) return;
    setLoadingMore(true);
    try {
      await loadCatalog(catalogPage + 1, selectedCategoryId, true);
    } catch {
      messageApi.error(APP_TEXT.HOME.ERROR_LOAD_MORE);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleAddToCart = useCallback(
    async (productId: number, productName: string, quantity: number = 1) => {
      if (!user) {
        messageApi.warning(APP_TEXT.HOME.LOGIN_TO_CART);
        return;
      }
      try {
        await cartService.addToCart(productId, quantity);
        messageApi.success(addedToCart(productName));
      } catch {
        messageApi.error(APP_TEXT.CART.ERROR_ADD);
      }
    },
    [user, messageApi, router],
  );

  const handleProtectedOrder = useCallback(() => {
    if (!user) {
      messageApi.warning(APP_TEXT.HOME.LOGIN_TO_ORDER);
      router.push(ROUTES.LOGIN);
    } else {
      router.push(ROUTES.ORDERS);
    }
  }, [user, messageApi, router]);
  const handleRetry = useCallback(() => {
    setLoading(true);
    setError(null);
    void loadHome();
  }, [loadHome]);

  if (loading && !home) {
    return <HomeSkeleton />;
  }
  if (error && !home) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <Alert type="error" title={error} showIcon />
        <Button type="primary" className="mt-4" onClick={handleRetry}>
          {APP_TEXT.HOME.RETRY}
        </Button>
      </div>
    );
  }

  if (!home) return null;

  const categories: Category[] = home.categories;

  return (
    <>
      {contextHolder}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-12 space-y-10 sm:space-y-12">

        {/* Hero */}
        <section className="relative w-full rounded-2xl overflow-hidden bg-gradient-to-r from-hero-from via-hero-via to-hero-to text-on-primary p-6 sm:p-10 lg:p-16 shadow-lg min-h-[280px] sm:min-h-[320px] lg:min-h-[360px] flex flex-col justify-center">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(var(--orange)_1px,transparent_1px)] [background-size:16px_16px]" aria-hidden />
          <div className="relative z-10 max-w-2xl space-y-4 sm:space-y-6">
            <span className="bg-orange text-on-primary px-3 sm:px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider inline-block shadow-sm">
              {home.banner.tag}
            </span>
            <h1 className="text-2xl sm:text-headline-lg lg:text-display-lg font-bold leading-tight tracking-tight">
              {home.banner.title}
            </h1>
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 pt-1 sm:pt-2">
              <Button
                type="primary"
                size="large"
                onClick={handleProtectedOrder}
                className="bg-hero-to text-on-primary font-bold h-11 sm:h-12 px-6 sm:px-8 rounded-lg shadow-md hover:opacity-90 border-none w-full sm:w-auto"
              >
                {APP_TEXT.HOME.ORDER_NOW}
              </Button>
              <Link href={ROUTES.REGISTER} className="w-full sm:w-auto">
                <Button
                  size="large"
                  block
                  className="bg-transparent text-on-primary border-on-primary/80 hover:border-on-primary font-bold h-11 sm:h-12 px-6 sm:px-8 rounded-lg hover:bg-on-primary/10"
                >
                  {APP_TEXT.HOME.REGISTER_PARTNER}
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
            <h2 className="text-xl sm:text-headline-md font-bold text-on-surface tracking-tight">
              {APP_TEXT.HOME.FEATURED_CATEGORIES}
            </h2>
            <Link
              href={ROUTES.DEFAULT_CATEGORIES_SLUG}
              className="text-primary hover:underline font-semibold flex items-center gap-1 text-sm w-fit"
            >
              {APP_TEXT.HOME.VIEW_ALL} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {categories.slice(0, 5).map((cat, idx) => (
              <Button
                style={{ borderRadius: '10px' }}
                key={`cat-${cat.id}-${idx}`}
                onClick={() => handleCategoryClick(cat.id)}
                className="h-42! flex flex-col items-center justify-center p-4 sm:p-6 h-auto bg-surface-container-lowest border border-outline-variant/60 rounded-xl hover:border-primary hover:shadow-md transition-all group text-center gap-2 sm:gap-3"
              >
                <div className="relative overflow-hidden rounded-full p-2.5 sm:p-3 bg-surface-container group-hover:scale-110 transition-transform">
                  <Image
                    unoptimized
                    src={cat.image?.trim() || '/img/logo.png'}
                    alt={cat.name}
                    width={40}
                    height={40}
                    className="object-cover w-10 h-10 rounded-full"
                  />
                </div>
                <span className="font-semibold text-on-surface group-hover:text-primary transition-colors text-xs sm:text-sm line-clamp-2">
                  {cat.name}
                </span>
              </Button>
            ))}
          </div>
        </section>

        {/* Flash sale + Hot deals */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8">
          <div className="xl:col-span-8 bg-surface-container-lowest border border-orange/30 rounded-2xl p-4 sm:p-6 shadow-sm space-y-4 sm:space-y-6 min-w-0">
            <div className="flex flex-wrap justify-between items-center gap-3 border-b border-outline-variant/40 pb-4">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <div className="p-2 bg-orange/10 text-orange rounded-lg">
                  <Zap className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
                </div>
                <h2 className="text-lg sm:text-headline-md font-bold text-orange">{APP_TEXT.HOME.FLASH_SALE}</h2>
                <div className="flex items-center gap-1.5 bg-orange text-on-primary px-2.5 sm:px-3 py-1 rounded font-mono font-bold text-xs sm:text-sm shadow-inner">
                  <span>{pad2(countdown.h)}</span>:<span>{pad2(countdown.m)}</span>:<span>{pad2(countdown.s)}</span>
                </div>
              </div>
              <Link href={ROUTES.DEFAULT_CATEGORIES_SLUG} className="text-orange hover:underline font-semibold text-sm">
                {APP_TEXT.HOME.VIEW_MORE}
              </Link>
            </div>

            {home.flashSale.length === 0 ? (
              <p className="text-on-surface-variant text-sm py-8 text-center">{APP_TEXT.HOME.EMPTY_FLASH_SALE}</p>
            ) : (
              <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-4 overflow-x-auto sm:overflow-visible pb-2 sm:pb-0 -mx-1 px-1 snap-x snap-mandatory">
                {home.flashSale.slice(0, 6).map((prod, idx) => (
                  <FlashSaleCard key={`flash-${prod.id}-${idx}`} product={prod} onAddToCart={(id, name) => handleAddToCart(id, name)} />
                ))}
              </div>
            )}
          </div>

          <div className="xl:col-span-4 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col gap-6 min-w-0">
            <div className="flex items-center gap-2 border-b border-outline-variant/40 pb-4">
              <Flame className="w-6 h-6 text-orange shrink-0" />
              <h2 className="text-lg sm:text-headline-md font-bold text-on-surface">{APP_TEXT.HOME.HOT_DEALS}</h2>
            </div>
            <div className="space-y-3 sm:space-y-4 flex-1">
              {home.hotDeals.slice(0, 6).map((deal, idx) => (
                <div
                  key={`deal-${deal.id}-${idx}`}
                  className="flex gap-3 sm:gap-4 p-3 bg-surface-container-low border border-outline-variant/60 rounded-xl hover:shadow-sm transition-shadow"
                >
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-lg overflow-hidden border border-outline-variant/40">
                    <Image
                      src={deal.imageUrl?.trim() || '/img/logo.png'}
                      alt={deal.name}
                      fill
                      className="object-cover" sizes="80px" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1 py-0.5">
                    <Link href={productHref(deal.slug)}>
                      <h4 className="font-semibold text-on-surface hover:text-primary transition-colors text-sm line-clamp-2">
                        {deal.name}
                      </h4>
                    </Link>
                    <p className="text-primary font-bold text-sm sm:text-base">
                      {formatVnd(deal.promotionPrice ?? deal.price)}
                    </p>
                    <div className="space-y-1 pt-1">
                      <div className="flex justify-between text-[10px] text-on-surface-variant font-medium">
                        <span>{soldLabel(deal.soldPercent ?? 0)}</span>
                      </div>
                      <Progress
                        percent={deal.soldPercent ?? 0}
                        showInfo={false}
                        size="small"
                        strokeColor="var(--orange)"
                        className="m-0"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {/* <Button
              type="primary"
              size="large"
              onClick={handleGoToHotDeals}
              className="w-full bg-orange hover:opacity-90 text-on-primary font-bold h-11 sm:h-12 shadow-sm border-none"
            >
              {APP_TEXT.HOME.ALL_DEALS_BTN}
            </Button> */}
          </div>
        </section>

        {/* Wholesale */}
        <section className="bg-hero-from rounded-2xl p-6 sm:p-8 lg:p-12 text-on-primary shadow-xl space-y-6 sm:space-y-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 sm:w-96 h-64 sm:h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 relative z-10 border-b border-on-primary/10 pb-4 sm:pb-6">
            <h2 className="text-xl sm:text-headline-lg font-bold tracking-tight">{APP_TEXT.HOME.WHOLESALE_SPECIALS}</h2>
            <Button
              size="large"
              onClick={handleViewMoreWholesale}
              className="bg-surface-container-lowest text-hero-from hover:bg-surface-container-low font-bold h-11 sm:h-12 px-6 rounded-lg shadow-md border-none w-full sm:w-auto"
            >
              {APP_TEXT.HOME.VIEW_MORE}
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 relative z-10">
            {home.wholesale.slice(0, 3).map((ws, idx) => {
              const status = wholesaleStatus(ws);
              return (
                <div
                  key={`ws-${ws.id}-${idx}`}
                  className="bg-on-primary/5 backdrop-blur-md border border-on-primary/15 rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-5 hover:border-on-primary/40 transition-all shadow-lg"
                >
                  <div className="space-y-3 sm:space-y-4">
                    <div className="flex justify-between items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono font-bold text-inverse-primary">
                        {APP_TEXT.PRODUCT.SKU} {ws.sku}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold text-on-primary shadow-sm ${status.className}`}>
                        {status.label}
                      </span>
                    </div>
                    <Link href={productHref(ws.slug)}>
                      <h3 className="font-bold text-base sm:text-title-lg text-on-primary hover:text-inverse-primary transition-colors line-clamp-2">
                        {ws.name}
                      </h3>
                    </Link>
                    <WholesalePriceList tiers={ws.priceTiers} retailPrice={ws.price} />
                  </div>
                  <WholesaleAddRow
                    onAdd={(qty) => handleAddToCart(ws.id, ws.name, qty)}
                  />
                </div>
              );
            })}
          </div>
        </section>

        {/* All products */}
        <section className="space-y-6 sm:space-y-8">
          <div className="flex flex-col gap-4 border-b border-outline-variant/60 pb-4">
            <h2 className="text-xl sm:text-headline-md font-bold text-on-surface tracking-tight">
              {APP_TEXT.HOME.ALL_PRODUCTS}
            </h2>
            <div className="flex flex-wrap gap-2">
              <Tag
                className={`px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer border-none transition-all ${selectedCategoryId === null
                  ? 'bg-primary! text-on-primary! shadow-sm'
                  : 'bg-surface-container! hover:bg-surface-variant text-on-surface-variant'
                  }`}
                onClick={() => handleCategoryFilter(null)}
              >
                {APP_TEXT.HOME.VIEW_ALL}
              </Tag>
              {categories.map((cat) => (
                <Tag
                  key={cat.id}
                  className={`px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold cursor-pointer border-none transition-all ${selectedCategoryId === cat.id
                    ? 'bg-primary! text-on-primary! shadow-sm'
                    : 'bg-surface-container! hover:bg-surface-variant text-on-surface-variant'
                    }`}
                  onClick={() => handleCategoryFilter(cat.id)}
                >
                  {cat.name}
                </Tag>
              ))}
            </div>
          </div>

          {loading && catalogProducts.length === 0 ? (
            <div className="flex justify-center py-12">
              <Spin size="large" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {catalogProducts.map((prod, idx) => (
                <ProductCard
                  key={`catalog-${prod.id}-${idx}`}
                  product={prod}
                  onAddToCart={(id, name) => handleAddToCart(id, name)}
                />
              ))}
            </div>
          )}

          {catalogPage < catalogTotalPages && (
            <div className="flex justify-center pt-4 sm:pt-6">
              <Button
                size="large"
                loading={loadingMore}
                onClick={handleLoadMore}
                className="bg-light-blue text-hero-to border-none font-bold h-11 sm:h-12 px-8 sm:px-12 rounded-full hover:bg-surface-container-high transition-colors shadow-sm w-full sm:w-auto max-w-md"
              >
                {viewMoreProducts(totalProducts)}
              </Button>
            </div>
          )}
        </section>
      </div>
    </>
  );
};
