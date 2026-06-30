'use client';

import React, { useCallback, useEffect, useState } from 'react';

import Image from 'next/image';
import { ChevronRight, Filter, List } from 'lucide-react';
import { Button, Checkbox, Pagination, Spin, message, Alert, InputNumber } from 'antd';
import { useRouter, useSearchParams } from 'next/navigation';
import { productService } from '@/services/product-service';
import type { Category, Product } from '@/types/product';
import { ProductCard } from '@/components/features/home/product-card';
import { APP_TEXT } from '@/constants/text';
import { normalizeSlug } from '@/utils/text-utils';
import { User } from '@/types/auth';
import { authService } from '@/services/auth-service';
import { ROUTES } from '@/constants/routes';
import { ASSETS } from '@/constants/assets';
import { cartService } from '@/services/cart-service';
import { addedToCart } from '@/utils/text-utils';

const PRICE_FILTERS = [
  { label: APP_TEXT.CATEGORY.PRICE_UNDER_100, value: 'under_100' },
  { label: APP_TEXT.CATEGORY.PRICE_100_500, value: '100_500' },
  { label: APP_TEXT.CATEGORY.PRICE_OVER_500, value: 'over_500' },
];


export const CategoryContent = ({ slugs }: { slugs?: string[] }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [brands, setBrands] = useState<string[]>([]);
  const [pendingPrice, setPendingPrice] = useState<string | null>(null);
  const [pendingCustomMin, setPendingCustomMin] = useState<number | null>(null);
  const [pendingCustomMax, setPendingCustomMax] = useState<number | null>(null);
  const [pendingBrands, setPendingBrands] = useState<string[]>([]);

  const [appliedPrice, setAppliedPrice] = useState<string | null>(null);
  const [appliedCustomMin, setAppliedCustomMin] = useState<number | null>(null);
  const [appliedCustomMax, setAppliedCustomMax] = useState<number | null>(null);
  const [appliedBrands, setAppliedBrands] = useState<string[]>([]);

  const [resolvedCategoryId, setResolvedCategoryId] = useState<number | null>(null);
  const [user, setUser] = useState<User | null>(() => authService.getUser());

  const hasChanges =
    pendingPrice !== appliedPrice ||
    pendingBrands.join(',') !== appliedBrands.join(',') ||
    pendingCustomMin !== appliedCustomMin ||
    pendingCustomMax !== appliedCustomMax;

  const searchParams = useSearchParams();
  const categoryIdParam = searchParams.get('categoryId');
  const pageParam = searchParams.get('page');

  const activeCategoryId = categoryIdParam ? parseInt(categoryIdParam, 10) : null;
  const activeCategory = categories.find((c) => c.id === resolvedCategoryId);
  const activeParentId = activeCategory?.parentId ?? resolvedCategoryId;

  const subcategories = activeParentId
    ? categories.filter((c) => c.parentId === activeParentId)
    : [];

  const currentPage = pageParam ? parseInt(pageParam, 10) : 1;
  const pageSize = 12;

  const router = useRouter();
  const [messageApi, contextHolder] = message.useMessage();

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        let minPrice: number | undefined;
        let maxPrice: number | undefined;
        if (appliedPrice === 'under_100') {
          maxPrice = 100000;
        } else if (appliedPrice === '100_500') {
          minPrice = 100000;
          maxPrice = 500000;
        } else if (appliedPrice === 'over_500') {
          minPrice = 500000;
        } else if (appliedCustomMin !== null || appliedCustomMax !== null) {
          minPrice = appliedCustomMin ?? undefined;
          maxPrice = appliedCustomMax ?? undefined;
        }

        const cats = await productService.getCategories();
        if (cancelled) return;

        let currentCategoryId = activeCategoryId;
        if (slugs && slugs.length > 0) {
          const targetSlug = normalizeSlug(slugs[slugs.length - 1]);
          const found = cats.find(c => normalizeSlug(c.slug) === targetSlug);
          if (found) {
            currentCategoryId = found.id;
          }
        }

        const [prods, fetchedBrands] = await Promise.all([
          productService.getProducts({
            page: currentPage,
            pageSize,
            categoryId: currentCategoryId,
            brands: appliedBrands,
            minPrice,
            maxPrice,
          }),
          productService.getBrands(),
        ]);

        if (!cancelled) {
          setCategories(cats);
          setResolvedCategoryId(currentCategoryId);
          setProducts(prods.items);
          setTotalProducts(prods.total);
          setBrands(fetchedBrands);
        }
      } catch (err) {
        if (!cancelled) setError(APP_TEXT.HOME.ERROR_LOAD_HOME);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void fetchData();

    return () => { cancelled = true; };
  }, [currentPage, activeCategoryId, JSON.stringify(slugs), appliedPrice, appliedBrands, appliedCustomMin, appliedCustomMax]);

  const handleApplyFilter = () => {
    setAppliedPrice(pendingPrice);
    setAppliedBrands(pendingBrands);
    setAppliedCustomMin(pendingCustomMin);
    setAppliedCustomMax(pendingCustomMax);
  };

  const handleResetFilter = () => {
    setPendingPrice(null);
    setPendingBrands([]);
    setPendingCustomMin(null);
    setPendingCustomMax(null);
    setAppliedPrice(null);
    setAppliedBrands([]);
    setAppliedCustomMin(null);
    setAppliedCustomMax(null);
  };

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', page.toString());
    router.push(`?${params.toString()}`);
  };

  const getCategoryPath = (id: number) => {
    const cat = categories.find(c => c.id === id);
    if (!cat) return '/category';
    if (cat.parentId) {
      const parent = categories.find(c => c.id === cat.parentId);
      if (parent) return `/category/${normalizeSlug(parent.slug)}/${normalizeSlug(cat.slug)}`;
    }
    return `/category/${normalizeSlug(cat.slug)}`;
  };

  const handleCategoryClick = (id: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('categoryId');
    params.delete('page');
    const path = getCategoryPath(id);
    const qs = params.toString();
    router.push(`${path}${qs ? `?${qs}` : ''}`);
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
  return (
    <>
      {contextHolder}
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

          {/* LEFT SIDEBAR */}
          <aside className="flex flex-col gap-6 md:col-span-1">
            {/* Categories */}
            <div className="bg-surface-container-lowest/80 backdrop-blur-xl rounded-3xl border border-outline-variant/40 shadow-xl overflow-hidden transition-all hover:shadow-2xl">
              <div className="bg-gradient-to-r from-surface-container-low to-surface-container-lowest p-5 border-b border-outline-variant/40 flex items-center gap-2">
                <List className="w-5 h-5 text-primary" />
                <h2 className="font-bold text-on-surface text-lg">{APP_TEXT.CATEGORY.TITLE}</h2>
              </div>
              <ul className="flex flex-col p-3 gap-1">
                {categories
                  .filter(cat => cat.parentId === null || cat.parentId === undefined)
                  .map((cat) => {
                    const isActive = activeParentId === cat.id;
                    return (
                      <li key={cat.id}>
                        <button
                          onClick={() => handleCategoryClick(cat.id)}
                          className={`w-full flex items-center justify-between px-4 py-3 text-sm font-semibold transition-all duration-300 rounded-2xl ${
                            isActive
                              ? 'bg-primary/10 text-primary shadow-sm'
                              : 'text-on-surface-variant hover:bg-surface-container-low hover:text-primary'
                          }`}
                        >
                          <span className="truncate">{cat.name}</span>
                          <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${isActive ? 'text-primary translate-x-1' : 'text-outline-variant'}`} />
                        </button>
                      </li>
                    );
                  })}
              </ul>
            </div>

            {/* Filters */}
            <div className="bg-surface-container-lowest/80 backdrop-blur-xl rounded-3xl border border-outline-variant/40 shadow-xl p-5">
              <div className="flex items-center gap-2 mb-6">
                <Filter className="w-5 h-5 text-primary" />
                <h2 className="font-bold text-primary text-lg">{APP_TEXT.CATEGORY.FILTER_TITLE}</h2>
              </div>

              <div className="space-y-6">
                {/* Price Filter */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-primary uppercase tracking-wider">{APP_TEXT.CATEGORY.PRICE_FILTER_TITLE}</h3>
                  <div className="flex flex-col gap-2">
                    {PRICE_FILTERS.map((f) => (
                      <Checkbox
                        key={f.value}
                        checked={pendingPrice === f.value}
                        onChange={(e) => {
                          setPendingPrice(e.target.checked ? f.value : null);
                          setPendingCustomMin(null);
                          setPendingCustomMax(null);
                        }}
                        className={`text-sm font-medium hover:text-primary! ${pendingPrice === f.value ? 'text-primary!' : 'text-on-surface-variant'
                          }`}
                      >
                        {f.label}
                      </Checkbox>
                    ))}
                  </div>

                  <div className="pt-2">
                    <span className="text-xs text-on-surface-variant font-medium mb-2 block">{APP_TEXT.CATEGORY.CUSTOM_PRICE_TITLE}</span>
                    <div className="flex flex-col gap-2">
                      <InputNumber
                        min={0}
                        placeholder={APP_TEXT.CATEGORY.PRICE_FROM}
                        value={pendingCustomMin}
                        onChange={(val) => {
                          setPendingCustomMin(val);
                          setPendingPrice(null);
                        }}
                        className="w-full !rounded-xl !h-10 flex items-center"
                      />
                      <InputNumber
                        min={0}
                        placeholder={APP_TEXT.CATEGORY.PRICE_TO}
                        value={pendingCustomMax}
                        onChange={(val) => {
                          setPendingCustomMax(val);
                          setPendingPrice(null);
                        }}
                        className="w-full !rounded-xl !h-10 flex items-center"
                      />
                    </div>
                  </div>
                </div>

                {/* Brand Filter */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-primary uppercase tracking-wider">{APP_TEXT.CATEGORY.BRAND_FILTER_TITLE}</h3>
                  <div className="flex flex-col gap-2">
                    {brands.map((b) => (
                      <Checkbox
                        key={b}
                        checked={pendingBrands.includes(b)}
                        onChange={(e) => {
                          setPendingBrands((prev) =>
                            e.target.checked
                              ? [...prev, b]
                              : prev.filter((item) => item !== b)
                          );
                        }}
                        className={`text-sm font-medium hover:text-primary! ${pendingBrands.includes(b) ? 'text-primary!' : 'text-on-surface-variant'
                          }`}
                      >
                        {b}
                      </Checkbox>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-col gap-3 mt-8 pt-6 border-t border-outline-variant/40">
                <Button
                  onClick={handleApplyFilter}
                  disabled={!hasChanges}
                  className="w-full h-12 !rounded-full !text-sm !font-bold flex items-center justify-center !border-none !text-on-primary hover:!text-white !bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg shadow-primary/30 hover:shadow-xl transition-all duration-300 disabled:!bg-none disabled:!bg-surface-container disabled:!text-on-surface-variant disabled:!shadow-none"
                >
                  {APP_TEXT.CATEGORY.APPLY_FILTER}
                </Button>
                {(appliedPrice || appliedBrands.length > 0 || appliedCustomMin !== null || appliedCustomMax !== null) && (
                  <Button
                    onClick={handleResetFilter}
                    className="w-full h-10 !rounded-full !text-sm !font-bold flex items-center justify-center !border-none !bg-error/10 !text-error hover:!bg-error/20 hover:-translate-y-0.5 transition-all shadow-sm"
                  >
                    {APP_TEXT.CATEGORY.RESET_FILTER}
                  </Button>
                )}
              </div>
            </div>
          </aside>

          {/* MAIN CONTENT */}
          <div className="col-span-1 md:col-span-3 flex flex-col gap-8 min-w-0">

            {/* Hero Banner */}
            <div className="relative w-full rounded-2xl overflow-hidden shadow-md aspect-[21/9] sm:aspect-[4/1] bg-surface-container">
              <Image
                src={ASSETS.BG_CATEGORY}
                alt={APP_TEXT.CATEGORY.BANNER_ALT}
                fill
                className="object-cover hover:scale-105 transition-transform duration-500"
                unoptimized
              />
            </div>

            {/* Sub-categories row */}
            {subcategories.length > 0 && (
              <div className="flex items-center gap-4 overflow-x-auto pt-2 pb-4 snap-x hide-scrollbar">
                {subcategories.map((sub) => {
                  const isSubActive = activeCategoryId === sub.id;
                  return (
                    <Button
                      key={sub.id}
                      type="text"
                      onClick={() => handleCategoryClick(sub.id)}
                      className={`group flex flex-col items-center justify-center !p-4 !h-auto min-w-[120px] !rounded-3xl transition-all duration-300 snap-start backdrop-blur-xl ${
                        isSubActive 
                          ? '!bg-primary/10 !border !border-primary/30 shadow-md' 
                          : '!bg-surface-container-lowest/80 !border !border-outline-variant/30 hover:!border-primary/40 hover:-translate-y-1'
                      }`}
                    >
                      <div className="relative w-20 h-20 mb-3 flex items-center justify-center transition-all duration-300 overflow-hidden bg-transparent">
                        <Image
                          src={sub.image?.trim() || ASSETS.LOGO}
                          alt={sub.name}
                          fill
                          className="object-contain p-1"
                          unoptimized
                        />
                      </div>
                      <span className={`text-sm font-bold text-center line-clamp-2 transition-colors duration-300 ${
                        isSubActive ? 'text-primary' : 'text-on-surface-variant group-hover:text-primary'
                      }`}>
                        {sub.name}
                      </span>
                    </Button>
                  );
                })}
              </div>
            )}

            {/* Products Grid */}
            {loading ? (
              <div className="flex justify-center py-20">
                <Spin size="large" />
              </div>
            ) : error ? (
              <Alert type="error" title={error} showIcon className="bg-error-container text-error border-error" />
            ) : products.length === 0 ? (
              <div className="bg-surface-container-lowest/80 backdrop-blur-xl rounded-3xl p-16 text-center shadow-xl border border-outline-variant/30 flex flex-col items-center justify-center min-h-[300px]">
                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
                  <Filter className="w-10 h-10 text-primary" />
                </div>
                <p className="text-on-surface-variant font-medium text-lg">{APP_TEXT.CATEGORY.EMPTY_PRODUCTS}</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {products.map((prod) => (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    onAddToCart={(id, name) => handleAddToCart(id, name)}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {!loading && totalProducts > 0 && (
              <div className="flex justify-center pt-8">
                <Pagination
                  current={currentPage}
                  pageSize={pageSize}
                  total={totalProducts}
                  onChange={handlePageChange}
                  showSizeChanger={false}
                />
              </div>
            )}

          </div>
        </div>
      </div>
    </>
  );
};
