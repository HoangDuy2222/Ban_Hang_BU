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
    <div className="container mx-auto px-4 py-8 sm:py-12 max-w-7xl">
      <div className="mb-9 sm:mb-18 text-center md:text-left">
        <h1 className="text-2xl sm:text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary mb-3 tracking-tight pb-1 leading-normal">
          {APP_TEXT.CART.PAGE_TITLE}
        </h1>
        <p className="text-on-surface-variant text-base sm:text-lg">{APP_TEXT.CART.PAGE_SUBTITLE}</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Cart Items */}
        {!cart || cart.items.length === 0 ? (
          <div className="bg-surface-container-lowest/80 backdrop-blur-xl rounded-3xl p-12 text-center shadow-xl border border-outline-variant/30 w-full flex flex-col items-center justify-center min-h-[400px]">
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6">
              <ShoppingCart className="w-12 h-12 text-primary" />
            </div>
            <p className="text-on-surface-variant font-medium mb-6 text-xl">{APP_TEXT.CART.EMPTY_CART}</p>
            <Button
              type="primary"
              size="large"
              className="h-12 px-8 rounded-full font-bold shadow-lg shadow-primary/20"
              onClick={() => router.push(ROUTES.HOME)}
            >
              {APP_TEXT.CART.CONTINUE_SHOPPING}
            </Button>
          </div>
        ) : (
          <div className="flex-1">
            <div className="bg-surface-container-lowest/80 backdrop-blur-xl rounded-3xl border border-outline-variant/50 shadow-xl overflow-hidden">
              <div className="px-6 py-5 border-b border-outline-variant/40 bg-gradient-to-r from-primary/10 to-secondary/5 flex items-center">
                <h2 className="font-bold text-on-surface text-lg sm:text-xl flex items-center gap-3">
                  <div className="p-2 bg-primary/20 rounded-xl text-primary">
                    <ShoppingCart className="w-5 h-5" />
                  </div>
                  {APP_TEXT.CART.PRODUCT_LIST_TITLE} <span className="text-primary bg-primary/10 px-3 py-1 rounded-full text-sm">{cart.items.length}</span>
                </h2>
              </div>

              <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 border-b border-outline-variant/40 text-xs sm:text-sm font-bold text-on-surface-variant! tracking-wider uppercase items-center bg-surface-container-lowest/50">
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

              <div className="divide-y divide-outline-variant/40">
                {cart.items.map((item) => (
                  <div key={item.idCartItem} className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center group hover:bg-surface-container-lowest/50 transition-colors">
                    <div className="col-span-1 md:col-span-5 flex items-center gap-3 sm:gap-4 min-w-0">
                      <Checkbox
                        className="shrink-0"
                        checked={selectedItemIds.includes(item.idCartItem)}
                        onChange={(e) => handleSelectItem(item.idCartItem, e.target.checked)}
                      />
                      <Link href={productHref(item.productSlug)} className="block flex-1 min-w-0">
                        <div className="flex gap-3 sm:gap-4 min-w-0 items-center">
                          <div className="w-20 h-20 sm:w-24 sm:h-24 relative bg-surface-container-lowest rounded-2xl border border-outline-variant/50 shrink-0 shadow-sm overflow-hidden group-hover:shadow-md transition-shadow">
                            {item.productImage ? (
                              <Image src={item.productImage} alt={item.productName} fill className="object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-on-surface-variant text-xs">{APP_TEXT.CART.NO_IMAGE}</div>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-bold text-on-surface line-clamp-2 wrap-break-word group-hover:text-primary transition-colors text-sm sm:text-base mb-1">{item.productName}</h3>
                            <p className="text-xs sm:text-sm text-on-surface-variant mb-2 truncate font-mono">{APP_TEXT.CART.SKU_LABEL} {item.productSku}</p>
                            <span className="inline-block px-3 py-1 text-xs bg-primary/10 text-primary rounded-full font-bold">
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
                        onClick={() => handleRemoveItem(item.idCartItem)}
                        className="w-12 h-12 p-0 flex items-center justify-center rounded-full text-on-surface-variant hover:!bg-error/10 hover:!text-error transition-colors focus:outline-none focus:ring-2 focus:ring-error/20 border-none shadow-none"
                        title={APP_TEXT.CART.HEADER_DELETE}
                      >
                        <Trash2 className="w-6 h-6" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {/* Order Summary */}
        <div className="w-full lg:w-95 shrink-0">
          <div className="bg-gradient-to-b from-surface-container-lowest to-surface-container/30 backdrop-blur-xl rounded-3xl p-6 sm:p-8 sticky top-24 border border-outline-variant/50 shadow-2xl">
            <h2 className="text-xl sm:text-2xl font-black text-on-surface mb-6 flex items-center gap-2">
              {APP_TEXT.CART.ORDER_SUMMARY_TITLE}
            </h2>

            <div className="space-y-4 mb-6 text-sm sm:text-base">
              <div className="flex justify-between items-center text-on-surface-variant">
                <span className="font-medium">{APP_TEXT.CART.TOTAL_PRODUCTS}</span>
                <span className="font-bold text-on-surface">{selectedTotalQuantity}</span>
              </div>
              <div className="flex justify-between items-center text-on-surface-variant">
                <span className="font-medium">{APP_TEXT.CART.TOTAL_PRICE}</span>
                <span className="font-bold text-on-surface">{formatVnd(selectedSubTotal)}</span>
              </div>
              {selectedDiscountAmount > 0 && (
                <div className="flex justify-between items-center text-tertiary font-bold bg-tertiary/10 px-3 py-2 rounded-xl">
                  <span>{APP_TEXT.CART.DISCOUNT_LABEL}</span>
                  <span>-{formatVnd(selectedDiscountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between items-center text-on-surface-variant">
                <span className="font-medium">{APP_TEXT.CART.SHIPPING_LABEL}</span>
                <span className="font-bold text-primary uppercase text-xs tracking-wider bg-primary/10 px-2 py-1 rounded-md">{APP_TEXT.CART.SHIPPING_FREE}</span>
              </div>
            </div>

            <div className="border-t border-outline-variant/40 pt-5 mb-8">
              <div className="flex justify-between items-end mb-2">
                <span className="text-on-surface-variant font-bold text-lg whitespace-pre-line leading-tight">{APP_TEXT.CART.TOTAL_PAYMENT_LABEL}</span>
                <span className="text-4xl sm:text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary drop-shadow-sm">{formatVnd(selectedTotalAmount)}</span>
              </div>
              {selectedDiscountAmount > 0 && (
                <p className="text-right text-sm text-tertiary font-medium">
                  {APP_TEXT.CART.SAVINGS_MSG.replace('{amount}', formatVnd(selectedDiscountAmount))}
                </p>
              )}
            </div>

            <Button
              size="large"
              disabled={selectedItemIds.length === 0}
              onClick={() => router.push(`${ROUTES.CHECKOUT}?items=${selectedItemIds.join(',')}`)}
              className="w-full mb-6 h-14 !rounded-full !text-lg !font-bold flex items-center justify-center !border-none !text-on-primary hover:!text-white !bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5 transition-all duration-300 disabled:!opacity-50 disabled:!cursor-not-allowed disabled:!transform-none disabled:!shadow-none"
            >
              <span>{APP_TEXT.CART.CONFIRM_ORDER_BTN}</span>
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-on-surface font-medium bg-surface-container-lowest/50 backdrop-blur-sm p-3.5 rounded-xl border border-outline-variant/30 shadow-sm">
                <div className="p-1.5 bg-primary/10 rounded-lg text-primary">
                  <ShieldCheck className="w-5 h-5 shrink-0" />
                </div>
                <span>{APP_TEXT.CART.SECURE_PAYMENT}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-on-surface font-medium bg-surface-container-lowest/50 backdrop-blur-sm p-3.5 rounded-xl border border-outline-variant/30 shadow-sm">
                <div className="p-1.5 bg-primary/10 rounded-lg text-primary">
                  <RefreshCw className="w-5 h-5 shrink-0" />
                </div>
                <span>{APP_TEXT.CART.RETURN_POLICY}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
