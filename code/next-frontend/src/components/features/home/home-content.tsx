'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Zap, Flame, ArrowRight, Trophy, ShoppingBag } from 'lucide-react';
import { Button, InputNumber, message, Progress, Tag, Alert, Spin, Carousel } from 'antd';
import { useRouter, useSearchParams } from 'next/navigation';
import { authService } from '@/services/auth-service';
import { productService } from '@/services/product-service';
import { cartService } from '@/services/cart-service';
import { User } from '@/types/auth';
import type { Category, FeaturedHomeResponse, PriceTier, Product } from '@/types/product';
import { APP_TEXT } from '@/constants/text';
import { ROUTES, AUTH_EVENTS } from '@/constants/routes';
import { HOME_BANNERS, ASSETS } from '@/constants/assets';
import { useCountdown } from '@/hooks/use-countdown';
import { HomeSkeleton } from '@/components/features/home/home-skeleton';
import { FlashSaleCard } from '@/components/features/home/flash-sale-card';
import { ProductCard } from '@/components/features/home/product-card';
import { HomeNewsSection } from '@/components/features/home/home-news-section';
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
    <div className="space-y-2 pt-3 sm:pt-4 border-t border-outline-variant/30 text-sm">
      {sortedTiers.length > 0 && (
        <p className="text-on-surface-variant text-xs font-semibold uppercase tracking-wide">
          {APP_TEXT.PRODUCT.WHOLESALE_PRICING}
        </p>
      )}
      {sortedTiers.map((tier, idx) => (
        <div key={`${tier.priceType}_${tier.minQuantity}_${idx}`} className="flex justify-between items-center gap-2">
          <span className="text-on-surface font-medium">
            {wholesaleTierRange(tier.minQuantity, tier.maxQuantity ?? undefined)} {APP_TEXT.PRODUCT.BOX}
          </span>
          <span className="font-bold text-success-green text-sm sm:text-base">
            {formatVnd(tier.sellingPrice)}
          </span>
        </div>
      ))}
      <div className="flex justify-between items-center gap-2 text-xs text-on-surface-variant pt-2 mt-2 border-t border-outline-variant/20">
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
        className="h-11 w-full sm:w-20 font-bold flex items-center justify-center bg-surface-container-lowest border-outline-variant/60 hover:border-primary focus-within:border-primary text-on-surface [&_.ant-input-number-input]:text-on-surface [&_.ant-input-number-input]:text-center"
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

  const handleCollapse = () => {
    setCatalogProducts((prev) => prev.slice(0, 8));
    setCatalogPage(1);
    const section = document.getElementById('catalog-section');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
      <div className=" w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-12 space-y-10 sm:space-y-12">

        {/* Hero Carousel */}
        {/* autoplaySpeed: Thời gian dừng ở mỗi ảnh (tính bằng milliseconds, ví dụ 3000 = 3 giây) */}
        <Carousel autoplay autoplaySpeed={3000} draggable arrows className="w-full rounded-2xl overflow-hidden shadow-lg [&_.ant-carousel-arrow]:text-on-primary [&_.ant-carousel-arrow]:w-10 [&_.ant-carousel-arrow]:h-10 [&_.ant-carousel-arrow]:bg-on-surface/20 hover:[&_.ant-carousel-arrow]:bg-on-surface/50 [&_.ant-carousel-arrow]:rounded-full">
          {HOME_BANNERS.map(item => (
            <div key={item.id}>
              <div
                className="w-full h-[280px] sm:h-[320px] lg:h-[360px] bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: `url('${item.bg}')` }}
              />
            </div>
          ))}
        </Carousel>

        {/* Categories */}
        <section className="space-y-4 sm:space-y-6 mt-12">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline gap-2">
            <h2 className="flex items-center gap-2 sm:gap-3 text-3xl sm:text-headline-md font-extrabold text-primary tracking-tight">
              <Trophy className="w-8 h-8 sm:w-10 sm:h-10 text-primary" />
              {APP_TEXT.HOME.FEATURED_CATEGORIES}
            </h2>
            <Link
              href={ROUTES.DEFAULT_CATEGORIES_SLUG}
              className="text-primary! hover:text-primary/80 font-semibold flex items-center gap-1 text-sm transition-colors"
            >
              {APP_TEXT.HOME.VIEW_ALL} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {categories.slice(0, 5).map((cat, idx) => (
              <div
                key={`cat-${cat.id}-${idx}`}
                onClick={() => handleCategoryClick(cat.id)}
                className="group cursor-pointer flex flex-col items-center justify-center p-5 sm:p-6 bg-secondary-fixed backdrop-blur-md rounded-2xl border border-white/60 hover:border-primary/30 hover:bg-white/90 shadow-sm hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 mb-4">
                  <Image
                    unoptimized
                    src={cat.image?.trim() || ASSETS.LOGO}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 768px) 80px, 96px"
                    className="object-contain drop-shadow-sm group-hover:scale-110 group-hover:drop-shadow-md transition-all duration-500"
                  />
                </div>
                <span className="font-bold text-on-surface group-hover:text-primary transition-colors text-sm sm:text-base text-center line-clamp-2 leading-snug">
                  {cat.name}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Flash sale + Hot deals */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8">
          <div className="xl:col-span-8 bg-gradient-to-br from-white/80 to-orange/5 backdrop-blur-xl border border-white/60 rounded-3xl p-5 sm:p-8 shadow-xl shadow-orange/5 space-y-6 sm:space-y-8 min-w-0 relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-orange/20 to-transparent rounded-bl-full -z-10 blur-3xl pointer-events-none" />

            <div className="flex flex-wrap justify-between items-center gap-4 border-b border-orange/10 pb-5 relative z-10">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="p-2.5 sm:p-3 bg-gradient-to-br from-orange to-error text-on-primary rounded-2xl shadow-lg shadow-orange/30 transform -rotate-6 hover:rotate-0 transition-transform">
                  <Zap className="w-6 h-6 sm:w-8 sm:h-8 fill-current" />
                </div>
                <h2 className="text-2xl sm:text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-orange to-error tracking-tight drop-shadow-sm">
                  {APP_TEXT.HOME.FLASH_SALE}
                </h2>
              </div>
              <Link
                href={ROUTES.DEFAULT_CATEGORIES_SLUG}
                className="group flex items-center gap-1.5 bg-surface-container-lowest text-orange border border-orange/20 hover:bg-gradient-to-r hover:from-orange hover:to-error hover:text-on-primary hover:border-transparent px-5 py-2 sm:py-2.5 rounded-full font-bold text-sm transition-all duration-300 shadow-sm hover:shadow-md"
              >
                {APP_TEXT.HOME.VIEW_MORE}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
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
              <Flame className="w-6 h-6 text-tertiary! shrink-0" />
              <h2 className="text-lg sm:text-headline-md font-bold text-tertiary!">{APP_TEXT.HOME.HOT_DEALS}</h2>
            </div>
            <div className="space-y-3 sm:space-y-4 flex-1">
              {home.hotDeals.slice(0, 6).map((deal, idx) => (
                <div
                  key={`deal-${deal.id}-${idx}`}
                  className="flex gap-3 sm:gap-4 p-3 bg-surface-container-low border border-outline-variant/60 rounded-xl hover:shadow-sm transition-shadow"
                >
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-lg overflow-hidden border border-outline-variant/40">
                    <Image
                      src={deal.imageUrl?.trim() || ASSETS.LOGO}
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
        <section className="bg-tertiary-fixed-dim! rounded-2xl p-6 sm:p-8 lg:p-12 text-on-primary shadow-xl space-y-6 sm:space-y-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 sm:w-96 h-64 sm:h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 relative z-10 border-b border-hero-via pb-4 sm:pb-6">
            <h2 className="text-hero-via text-4xl sm:text-headline-lg font-bold tracking-tight">{APP_TEXT.HOME.WHOLESALE_SPECIALS}</h2>
            <Button
              size="large"
              onClick={handleViewMoreWholesale}
              className="bg-orange! text-on-tertiary!  hover:bg-surface-container-low font-bold h-11 sm:h-12 px-6 rounded-lg shadow-md border-none w-full sm:w-auto"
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
                  className="bg-surface-container-lowest border border-outline-variant/30 rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-5 hover:border-primary/40 hover:shadow-xl transition-all shadow-md"
                >
                  <div className="space-y-3 sm:space-y-4">
                    <div className="flex justify-between items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono font-bold text-outline">
                        {APP_TEXT.PRODUCT.SKU} {ws.sku}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold text-on-primary! shadow-sm ${status.className}`}>
                        {status.label}
                      </span>
                    </div>
                    <Link href={productHref(ws.slug)}>
                      <h3 className="font-bold text-base sm:text-title-lg text-on-surface hover:text-primary transition-colors line-clamp-2">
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
        <section id="catalog-section" className="space-y-6 sm:space-y-8">
          <div className="flex flex-col gap-5 border-b border-outline-variant/40 pb-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 sm:p-3 bg-gradient-to-br from-primary to-secondary text-on-primary rounded-2xl shadow-lg shadow-primary/20">
                <ShoppingBag className="w-4 h-4 sm:w-6 sm:h-6 opacity-90" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary tracking-tight">
                {APP_TEXT.HOME.ALL_PRODUCTS}
              </h2>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                className={`px-5 py-2.5 rounded-full text-sm font-bold cursor-pointer transition-all duration-300 shadow-sm ${selectedCategoryId === null
                  ? 'bg-gradient-to-r from-primary to-secondary text-on-primary shadow-primary/30 transform -translate-y-0.5 border-none'
                  : 'bg-surface-container-lowest/60 backdrop-blur-md text-on-surface hover:text-primary hover:bg-surface-container-lowest hover:shadow-md border border-outline-variant/60 hover:border-primary/30'
                  }`}
                onClick={() => handleCategoryFilter(null)}
              >
                {APP_TEXT.HOME.VIEW_ALL}
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  className={`px-5 py-2.5 rounded-full text-sm font-bold cursor-pointer transition-all duration-300 shadow-sm ${selectedCategoryId === cat.id
                    ? 'bg-gradient-to-r from-primary to-secondary text-on-primary shadow-primary/30 transform -translate-y-0.5 border-none'
                    : 'bg-surface-container-lowest/60 backdrop-blur-md text-on-surface hover:text-primary hover:bg-surface-container-lowest hover:shadow-md border border-outline-variant/60 hover:border-primary/30'
                    }`}
                  onClick={() => handleCategoryFilter(cat.id)}
                >
                  {cat.name}
                </button>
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

          {(catalogPage < catalogTotalPages || catalogPage > 1) && (
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4 sm:pt-6">
              {catalogPage < catalogTotalPages && (
                <Button
                  size="large"
                  loading={loadingMore}
                  onClick={handleLoadMore}
                  style={{
                    background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                    color: 'var(--on-primary)',
                    border: 'none',
                    fontWeight: 700,
                    height: '48px',
                    padding: '0 3rem',
                    borderRadius: '9999px',
                    boxShadow: 'var(--shadow-lg)',
                    width: '100%',
                    maxWidth: '28rem',
                  }}
                >
                  {viewMoreProducts(totalProducts)}
                </Button>
              )}
              {catalogPage > 1 && (
                <Button
                  size="large"
                  onClick={handleCollapse}
                  style={{
                    background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                    color: 'var(--on-primary)',
                    border: 'none',
                    fontWeight: 700,
                    height: '48px',
                    padding: '0 3rem',
                    borderRadius: '9999px',
                    boxShadow: 'var(--shadow-sm)',
                    width: '100%',
                    maxWidth: '28rem',
                  }}
                >
                  {APP_TEXT.PRODUCT.COLLAPSE || 'Thu gọn'}
                </Button>
              )}
            </div>
          )}
        </section>

        {/* Latest News */}
        <HomeNewsSection />
      </div>
    </>
  );
};
