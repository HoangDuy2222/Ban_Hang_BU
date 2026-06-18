'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { cartService, CartDto } from '@/services/cart-service';
import { authService } from '@/services/auth-service';
import { Trash2, ShieldCheck, RefreshCw, ArrowRight, ShoppingCart } from 'lucide-react';
import { formatVnd, productHref } from '@/utils/format';
import { APP_TEXT } from '@/constants/text';
import { ROUTES } from '@/constants/routes';
import { Button, Input, Checkbox, InputNumber } from 'antd';
import Link from 'next/link';
import type { Product } from '@/types/product';
import { discountPercent } from '@/utils/format';
import { it } from 'node:test';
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
};

export function CartContent() {
  const router = useRouter();
  const [cart, setCart] = useState<CartDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedItemIds, setSelectedItemIds] = useState<number[]>([]);
  const [isSelectionInitialized, setIsSelectionInitialized] = useState(false);

  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      const data = await cartService.getCart();
      setCart(data);

      setSelectedItemIds(prev => {
        if (!isSelectionInitialized) {
          setIsSelectionInitialized(true);
          return data.items.map(i => i.idCartItem);
        }

        return prev.filter(id => data.items.some(i => i.idCartItem === id));
      });
    } catch (error) {
      console.error(APP_TEXT.CART.ERROR_FETCH, error);
    } finally {
      setLoading(false);
    }
  }, [isSelectionInitialized]);

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      router.push(ROUTES.LOGIN);
      return;
    }

    queueMicrotask(() => {
      void fetchCart();
    });
  }, [fetchCart, router]);

  const handleUpdateQuantity = async (itemId: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    try {
      await cartService.updateQuantity(itemId, newQuantity);
      fetchCart();
    } catch (error) {
      console.error(APP_TEXT.CART.ERROR_UPDATE, error);
    }
  };

  const handleQuantityInputChange = (itemId: number, value: string, maxQuantity: number) => {
    if (value !== '' && !/^\d+$/.test(value)) return;

    setCart(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        items: prev.items.map(item => {
          if (item.idCartItem === itemId) {
            let nextVal = value === '' ? ('' as unknown as number) : parseInt(value, 10);
            if (typeof nextVal === 'number' && nextVal > maxQuantity) {
              nextVal = maxQuantity;
            }
            return { ...item, quantity: nextVal };
          }
          return item;
        })
      };
    });
  };


  const handleQuantityInputBlur = async (itemId: number, currentQuantity: number, maxQuantity: number) => {
    let finalQuantity = (typeof currentQuantity === 'number' && currentQuantity > 0) ? currentQuantity : 1;
    if (finalQuantity > maxQuantity) {
      finalQuantity = maxQuantity;
    }

    // Always sync with backend on blur to ensure we have the correct total and wholesale price
    try {
      await cartService.updateQuantity(itemId, finalQuantity);
      fetchCart();
    } catch (error) {
      console.error(APP_TEXT.CART.ERROR_UPDATE, error);
      fetchCart(); // Revert on error
    }
  };

  const handleRemoveItem = async (itemId: number) => {
    if (!confirm(APP_TEXT.CART.CONFIRM_REMOVE)) return;
    try {
      await cartService.removeItem(itemId);
      fetchCart();
    } catch (error) {
      console.error(APP_TEXT.CART.ERROR_REMOVE, error);
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (!cart) return;
    if (checked) {
      setSelectedItemIds(cart.items.map(i => i.idCartItem));
    } else {
      setSelectedItemIds([]);
    }
  };

  const handleSelectItem = (itemId: number, checked: boolean) => {
    if (checked) {
      setSelectedItemIds(prev => [...prev, itemId]);
    } else {
      setSelectedItemIds(prev => prev.filter(id => id !== itemId));
    }
  };

  if (loading && !cart) {
    return (
      <div className="flex justify-center items-center min-h-100">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const selectedItems = cart?.items.filter(item => selectedItemIds.includes(item.idCartItem)) || [];
  const selectedTotalQuantity = selectedItems.reduce((acc, item) => acc + item.quantity, 0);
  const selectedSubTotal = selectedItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const selectedTotalAmount = selectedItems.reduce((acc, item) => acc + item.itemTotal, 0);
  const selectedDiscountAmount = selectedSubTotal - selectedTotalAmount;

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-primary mb-2">{APP_TEXT.CART.PAGE_TITLE}</h1>
        <p className="text-on-surface-variant">{APP_TEXT.CART.PAGE_SUBTITLE}</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Cart Items */}
        {!cart || cart.items.length === 0 ? (
          <div className="bg-surface rounded-lg p-8 text-center shadow-sm border border-outline-variant w-full">
            <p className="text-on-surface-variant mb-4 text-lg">{APP_TEXT.CART.EMPTY_CART}</p>
            <Button
              type="primary"
              size="large"
              onClick={() => router.push(ROUTES.HOME)}
            >
              {APP_TEXT.CART.CONTINUE_SHOPPING}
            </Button>
          </div>
        ) : (
          <div className="flex-1">
            <div className="bg-surface rounded-lg border border-outline-variant shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-low flex items-center">
                <h2 className="font-semibold text-on-surface text-lg flex items-center gap-2">
                  <ShoppingCart />{APP_TEXT.CART.PRODUCT_LIST_TITLE} ({cart.items.length})
                </h2>
              </div>

              <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 border-b border-outline-variant text-sm font-medium text-on-surface-variant! uppercase items-center">
                <div className="col-span-5 flex items-center gap-3">
                  <Checkbox
                    checked={cart.items.length > 0 && selectedItemIds.length === cart.items.length}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                  />
                  {APP_TEXT.CART.HEADER_PRODUCT}
                </div>
                <div className="col-span-2 text-center">{APP_TEXT.CART.HEADER_UNIT_PRICE}</div>
                <div className="col-span-2 text-center">{APP_TEXT.CART.HEADER_QUANTITY}</div>
                <div className="col-span-2 text-center">{APP_TEXT.CART.HEADER_SUBTOTAL}</div>
                <div className="col-span-1 text-center">{APP_TEXT.CART.HEADER_DELETE}</div>
              </div>

              <div className="divide-y divide-outline-variant">
                {cart.items.map((item) => (
                  <div key={item.idCartItem} className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="col-span-1 md:col-span-5 flex items-center gap-3 min-w-0">
                      <Checkbox
                        className="shrink-0"
                        checked={selectedItemIds.includes(item.idCartItem)}
                        onChange={(e) => handleSelectItem(item.idCartItem, e.target.checked)}
                      />
                      <Link href={productHref(item.productSlug)} className="block">
                        <div className="flex gap-3 min-w-0">
                          <div className="w-20 h-20 relative bg-surface-container rounded border border-outline-variant shrink-0">
                            {item.productImage ? (
                              <Image src={item.productImage} alt={item.productName} fill className="object-cover rounded" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-on-surface-variant text-xs">{APP_TEXT.CART.NO_IMAGE}</div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-semibold text-on-surface line-clamp-2 wrap-break-word">{item.productName}</h3>
                            <p className="text-sm text-on-surface-variant mb-1 truncate">{APP_TEXT.CART.SKU_LABEL} {item.productSku}</p>
                            <span className="inline-block px-2 py-0.5 text-xs bg-primary/10 text-primary rounded font-medium">
                              {item.isWholesale ? APP_TEXT.CART.TYPE_WHOLESALE : APP_TEXT.CART.TYPE_RETAIL}
                            </span>
                          </div>
                        </div>
                      </Link>
                    </div>

                    <div className="col-span-1 md:col-span-2 flex flex-col items-center justify-center mt-2 md:mt-0">
                      <div className="flex flex-col items-center">
                        <span className="font-semibold text-on-surface">{formatVnd(item.promotionPrice)}</span>
                        {item.price > item.promotionPrice && (
                          <span className="text-xs text-on-surface-variant line-through">{formatVnd(item.price)}</span>
                        )}
                      </div>
                    </div>

                    <div className="col-span-1 md:col-span-2 flex items-center justify-center mt-2 md:mt-0">
                      <InputNumber
                        size="small"
                        min={1}
                        max={item.productQuantity}
                        mode="spinner"
                        value={item.quantity}
                        onChange={(value) => {
                          handleQuantityInputChange(item.idCartItem, value === null ? '' : value.toString(), item.productQuantity);
                        }}
                        onStep={(value) => {
                          handleUpdateQuantity(item.idCartItem, Number(value));
                        }}
                        onBlur={(e) => {
                          const valStr = e.target.value.replace(/\D/g, '');
                          const val = valStr ? parseInt(valStr, 10) : 1;
                          handleQuantityInputBlur(item.idCartItem, val, item.productQuantity);
                        }}
                        onPressEnter={(e) => {
                          (e.target as HTMLInputElement).blur();
                        }}
                      />
                    </div>

                    <div className="col-span-1 md:col-span-2 text-center font-semibold text-primary mt-2 md:mt-0">
                      {formatVnd(item.itemTotal)}
                    </div>

                    <div className="col-span-1 md:col-span-1 flex justify-center mt-2 md:mt-0">
                      <Button
                        type="text"
                        danger
                        onClick={() => handleRemoveItem(item.idCartItem)}
                        icon={<Trash2 className="w-5 h-5 text-error!" />}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {/* Order Summary */}
        <div className="w-full lg:w-95 shrink-0">
          <div className="bg-surface-container-low rounded-lg p-6 sticky top-6 border border-outline-variant">
            <h2 className="text-xl font-bold text-on-surface mb-6">{APP_TEXT.CART.ORDER_SUMMARY_TITLE}</h2>

            <div className="space-y-4 mb-6">
              <div className="flex justify-between items-center text-on-surface-variant">
                <span>{APP_TEXT.CART.TOTAL_PRODUCTS}</span>
                <span className="font-medium text-on-surface">{selectedTotalQuantity}</span>
              </div>
              <div className="flex justify-between items-center text-on-surface-variant">
                <span>{APP_TEXT.CART.TOTAL_PRICE}</span>
                <span className="font-medium text-on-surface">{formatVnd(selectedSubTotal)}</span>
              </div>
              {selectedDiscountAmount > 0 && (
                <div className="flex justify-between items-center text-tertiary font-medium">
                  <span>{APP_TEXT.CART.DISCOUNT_LABEL}</span>
                  <span>-{formatVnd(selectedDiscountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between items-center text-on-surface-variant">
                <span>{APP_TEXT.CART.SHIPPING_LABEL}</span>
                <span className="font-medium text-tertiary">{APP_TEXT.CART.SHIPPING_FREE}</span>
              </div>
            </div>

            <div className="border-t border-outline-variant pt-4 mb-6">
              <div className="flex justify-between items-end mb-2">
                <span className="text-on-surface font-semibold text-lg whitespace-pre-line">{APP_TEXT.CART.TOTAL_PAYMENT_LABEL}</span>
                <span className="text-4xl font-bold text-primary">{formatVnd(selectedTotalAmount)}</span>
              </div>
              {selectedDiscountAmount > 0 && (
                <p className="text-right text-sm text-secondary italic">
                  {APP_TEXT.CART.SAVINGS_MSG.replace('{amount}', formatVnd(selectedDiscountAmount))}
                </p>
              )}
            </div>

            <Button
              type="primary"
              size="large"
              block
              disabled={selectedItemIds.length === 0}
              onClick={() => router.push(`${ROUTES.CHECKOUT}?items=${selectedItemIds.join(',')}`)}
              className="mb-6 h-12 text-base flex items-center justify-center"
            >
              {APP_TEXT.CART.CONFIRM_ORDER_BTN}
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-on-surface-variant bg-surface/60 p-3 rounded-md">
                <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
                <span>{APP_TEXT.CART.SECURE_PAYMENT}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-on-surface-variant bg-surface/60 p-3 rounded-md">
                <RefreshCw className="w-5 h-5 text-primary shrink-0" />
                <span>{APP_TEXT.CART.RETURN_POLICY}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
