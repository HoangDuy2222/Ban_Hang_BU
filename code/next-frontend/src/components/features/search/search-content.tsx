'use client';

import React, { useCallback, useEffect, useState } from 'react';

import { Filter } from 'lucide-react';
import { Button, Checkbox, Pagination, Spin, message, Alert } from 'antd';
import { useRouter, useSearchParams } from 'next/navigation';
import { productService } from '@/services/product-service';
import type { Product } from '@/types/product';
import { ProductCard } from '@/components/features/home/product-card';
import { APP_TEXT } from '@/constants/text';
import { authService } from '@/services/auth-service';
import { cartService } from '@/services/cart-service';
import { User } from '@/types/auth';
import { AUTH_EVENTS } from '@/constants/routes';
import { addedToCart } from '@/utils/text-utils';

const PRICE_FILTERS = [
  { label: APP_TEXT.CATEGORY.PRICE_UNDER_100, value: 'under_100' },
  { label: APP_TEXT.CATEGORY.PRICE_100_500, value: '100_500' },
  { label: APP_TEXT.CATEGORY.PRICE_OVER_500, value: 'over_500' },
];

export const SearchContent = ({ keyword }: { keyword?: string }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [brands, setBrands] = useState<string[]>([]);
  const [origins, setOrigins] = useState<string[]>([]);

  const [pendingPrice, setPendingPrice] = useState<string | null>(null);
  const [pendingCustomMin, setPendingCustomMin] = useState<number | null>(null);
  const [pendingCustomMax, setPendingCustomMax] = useState<number | null>(null);
  const [pendingBrands, setPendingBrands] = useState<string[]>([]);
  const [pendingOrigins, setPendingOrigins] = useState<string[]>([]);

  const [appliedPrice, setAppliedPrice] = useState<string | null>(null);
  const [appliedCustomMin, setAppliedCustomMin] = useState<number | null>(null);
  const [appliedCustomMax, setAppliedCustomMax] = useState<number | null>(null);
  const [appliedBrands, setAppliedBrands] = useState<string[]>([]);
  const [appliedOrigins, setAppliedOrigins] = useState<string[]>([]);
  const [appliedSort, setAppliedSort] = useState<string>('');

  const hasChanges =
    pendingPrice !== appliedPrice ||
    pendingBrands.join(',') !== appliedBrands.join(',') ||
    pendingOrigins.join(',') !== appliedOrigins.join(',') ||
    pendingCustomMin !== appliedCustomMin ||
    pendingCustomMax !== appliedCustomMax;

  const searchParams = useSearchParams();
  const pageParam = searchParams.get('page');

  const currentPage = pageParam ? parseInt(pageParam, 10) : 1;
  const pageSize = 12;

  const router = useRouter();
  const [messageApi, contextHolder] = message.useMessage();
  const [user, setUser] = useState<User | null>(() => authService.getUser());

  const checkAuth = useCallback(() => {
    setUser(authService.getUser());
  }, []);

  useEffect(() => {
    window.addEventListener(AUTH_EVENTS.AUTH_CHANGE, checkAuth);
    return () => window.removeEventListener(AUTH_EVENTS.AUTH_CHANGE, checkAuth);
  }, [checkAuth]);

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
    [user, messageApi],
  );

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

        const [prods, fetchedBrands, fetchedOrigins] = await Promise.all([
          productService.getProducts({
            page: currentPage,
            pageSize,
            keyword,
            brands: appliedBrands,
            origins: appliedOrigins,
            minPrice,
            maxPrice,
            sortBy: appliedSort,
          }),
          productService.getBrands(),
          productService.getOrigins(),
        ]);

        if (!cancelled) {
          setProducts(prods.items);
          setTotalProducts(prods.total);
          setBrands(fetchedBrands);
          setOrigins(fetchedOrigins);
        }
      } catch (err) {
        if (!cancelled) setError(APP_TEXT.HOME.ERROR_LOAD_HOME);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void fetchData();

    return () => { cancelled = true; };
  }, [currentPage, keyword, appliedPrice, appliedBrands, appliedOrigins, appliedCustomMin, appliedCustomMax, appliedSort]);

  const handleApplyFilter = () => {
    setAppliedPrice(pendingPrice);
    setAppliedBrands(pendingBrands);
    setAppliedOrigins(pendingOrigins);
    setAppliedCustomMin(pendingCustomMin);
    setAppliedCustomMax(pendingCustomMax);
  };

  const handleResetFilter = () => {
    setPendingPrice(null);
    setPendingBrands([]);
    setPendingOrigins([]);
    setPendingCustomMin(null);
    setPendingCustomMax(null);

    setAppliedPrice(null);
    setAppliedBrands([]);
    setAppliedOrigins([]);
    setAppliedCustomMin(null);
    setAppliedCustomMax(null);
  };

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', page.toString());
    router.push(`?${params.toString()}`);
  };

  return (
    <>
      {contextHolder}
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* Title Section */}
        <div className="flex flex-col gap-1 mb-2">
          <h1 className="text-2xl font-bold text-on-surface">
            {APP_TEXT.CATEGORY.SEARCH_RESULT_TITLE} <span className="text-primary italic">&ldquo;{ keyword || ''}&rdquo;</span>
          </h1>
          <p className="text-on-surface-variant">
            {APP_TEXT.CATEGORY.SEARCH_RESULT_DESC.replace('{totalProducts}', totalProducts.toString())}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* LEFT SIDEBAR */}
          <aside className="flex flex-col gap-6 md:col-span-1">

            {/* Filters */}
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant/40 shadow-sm overflow-hidden p-4">
              <div className="flex items-center gap-2 mb-4">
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
                </div>

                {/* Brand Filter */}
                {brands.length > 0 && (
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
                          className={`text-sm font-medium hover:text-primary! ${pendingBrands.includes(b) ? 'text-primary!' : 'text-on-surface-variant'}`}
                        >
                          {b}
                        </Checkbox>
                      ))}
                    </div>
                  </div>
                )}

                {/* Origin Filter */}
                {origins.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-primary uppercase tracking-wider">{APP_TEXT.CATEGORY.ORIGIN_FILTER_TITLE}</h3>
                    <div className="flex flex-col gap-2">
                      {origins.map((o) => (
                        <Checkbox
                          key={o}
                          checked={pendingOrigins.includes(o)}
                          onChange={(e) => {
                            setPendingOrigins((prev) =>
                              e.target.checked
                                ? [...prev, o]
                                : prev.filter((item) => item !== o)
                            );
                          }}
                          className={`text-sm font-medium hover:text-primary! ${pendingOrigins.includes(o) ? 'text-primary!' : 'text-on-surface-variant'}`}
                        >
                          {o}
                        </Checkbox>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex flex-col gap-2 mt-6 pt-4 border-t border-outline-variant/40">
                <Button
                  type="primary"
                  disabled={!hasChanges}
                  onClick={handleApplyFilter}
                  className="w-full font-semibold rounded-lg"
                >
                  {APP_TEXT.CATEGORY.APPLY_FILTER}
                </Button>
                {(appliedPrice || appliedBrands.length > 0 || appliedOrigins.length > 0 || appliedCustomMin !== null || appliedCustomMax !== null) && (
                  <Button
                    type="text"
                    onClick={handleResetFilter}
                    className="w-full text-outline hover:text-error! font-medium"
                  >
                    {APP_TEXT.CATEGORY.RESET_FILTER}
                  </Button>
                )}
              </div>
            </div>
          </aside>

          {/* MAIN CONTENT */}
          <div className="col-span-1 md:col-span-3 flex flex-col gap-6 min-w-0">

            {/* Sorting Section */}
            <div className="flex items-center gap-4 bg-surface-container-lowest rounded-xl p-3 border border-outline-variant/40 shadow-sm">
              <span className="text-sm font-bold text-on-surface-variant uppercase ml-2">{APP_TEXT.CATEGORY.SORT_TITLE}</span>
              <div className="flex gap-2">
                <Button
                  type={appliedSort === 'price_asc' ? 'primary' : 'default'}
                  onClick={() => setAppliedSort(appliedSort === 'price_asc' ? '' : 'price_asc')}
                >
                  {APP_TEXT.CATEGORY.SORT_PRICE_ASC}
                </Button>
                <Button
                  type={appliedSort === 'price_desc' ? 'primary' : 'default'}
                  onClick={() => setAppliedSort(appliedSort === 'price_desc' ? '' : 'price_desc')}
                >
                  {APP_TEXT.CATEGORY.SORT_PRICE_DESC}
                </Button>
              </div>
            </div>

            {/* Products Grid */}
            {loading ? (
              <div className="flex justify-center py-20">
                <Spin size="large" />
              </div>
            ) : error ? (
              <Alert type="error" title={error} showIcon className="bg-error-container text-error border-error" />
            ) : products.length === 0 ? (
              <div className="py-20 text-center text-on-surface-variant font-medium">
                {APP_TEXT.CATEGORY.EMPTY_PRODUCTS}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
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
