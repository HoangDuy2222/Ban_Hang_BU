'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { cartService, CartDto } from '@/services/cart-service';
import { authService } from '@/services/auth-service';
import { orderService, OrderDto } from '@/services/order-service';
import { ShieldCheck, CheckCircle2, ShoppingBag, ClipboardList, ArrowLeft, ArrowRight, CreditCard } from 'lucide-react';
import { formatVnd } from '@/utils/format';
import { APP_TEXT } from '@/constants/text';
import { ROUTES } from '@/constants/routes';
import { checkoutSchema } from '@/schemas/checkout';
import { Button, Input, Radio } from 'antd';
import Link from 'next/link';
import { axiosClient } from '@/lib/axios';

export function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const itemsParam = searchParams.get('items');
  const vnpayStatus = searchParams.get('vnpay_status');
  const vnpayOrderId = searchParams.get('orderId');
  const selectedItemIds = itemsParam ? itemsParam.split(',').map(Number) : [];

  const [cart, setCart] = useState<CartDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<OrderDto | null>(null);

  // Payment method state
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'VNPAY'>('COD');

  // Form states
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');

  // Validation errors
  const [errors, setErrors] = useState<{
    fullName?: string;
    phone?: string;
    email?: string;
    address?: string;
  }>({});

  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      const data = await cartService.getCart();
      setCart(data);
    } catch (error) {
      console.error(APP_TEXT.CART.ERROR_FETCH, error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      router.push(ROUTES.LOGIN);
      return;
    }

    // Handle VNPay return
    if (vnpayStatus === 'success' && vnpayOrderId) {
      // Fetch order to show in success modal
      orderService.getOrders().then((orders) => {
        const found = orders.find(o => o.idOrder === Number(vnpayOrderId));
        if (found) {
          setCreatedOrder(found);
          setIsSuccessModalOpen(true);
        } else {
          // Mock if not found in list easily
          setCreatedOrder({
            idOrder: Number(vnpayOrderId),
            orderCode: `VNPay-${vnpayOrderId}`,
            receiverEmail: authService.getUser()?.email || '',
            totalPrice: 0,
            status: 2,
            orderType: 'VNPAY',
            createDate: new Date().toISOString(),
          } as OrderDto);
          setIsSuccessModalOpen(true);
        }
      }).catch(() => {
        setIsSuccessModalOpen(true);
      });
      return;
    } else if (vnpayStatus === 'failed') {
      alert(APP_TEXT.CHECKOUT.PAYMENT_VNPAY_FAILED);
    }

    // Prefill user profile info
    const currentUser = authService.getUser();
    if (currentUser) {
      setFullName(currentUser.fullName || '');
      setEmail(currentUser.email || '');
    }

    queueMicrotask(() => {
      void fetchCart();
    });
  }, [fetchCart, router, vnpayStatus, vnpayOrderId]);

  const validateForm = () => {
    const result = checkoutSchema.safeParse({
      fullName,
      phone,
      email,
      address,
      note: note || undefined,
    });

    if (!result.success) {
      const newErrors: typeof errors = {};
      result.error.issues.forEach((issue) => {
        const path = issue.path[0] as keyof typeof errors;
        if (path) {
          newErrors[path] = issue.message;
        }
      });
      setErrors(newErrors);
      return false;
    }

    setErrors({});
    return true;
  };

  const validateField = (field: string, value: string) => {
    const data = {
      fullName,
      phone,
      email,
      address,
      note: note || undefined,
      [field]: value
    };
    const result = checkoutSchema.safeParse(data);
    if (!result.success) {
      const issue = result.error.issues.find(i => i.path[0] === field);
      setErrors(prev => ({ ...prev, [field]: issue ? issue.message : '' }));
    } else {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setSubmitLoading(true);
      const order = await orderService.checkout({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        note: note.trim(),
        orderType: paymentMethod,
        cartItemIds: selectedItemIds.length > 0 ? selectedItemIds : undefined
      });

      if (paymentMethod === 'VNPAY') {
        // Redirect to VNPay
        const response = await axiosClient.get(`/api/v1/payment/create_payment?orderId=${order.idOrder}`);
        if (response.data && response.data.paymentUrl) {
          window.location.href = response.data.paymentUrl;
        } else {
          alert(APP_TEXT.CHECKOUT.PAYMENT_LINK_FAILED);
          setSubmitLoading(false);
        }
      } else {
        // COD
        setCreatedOrder(order);
        setIsSuccessModalOpen(true);
        setSubmitLoading(false);
      }
    } catch (error) {
      console.error(APP_TEXT.CHECKOUT.ORDER_ERROR_LOG, error);
      alert(APP_TEXT.CHECKOUT.ORDER_ERROR_ALERT);
      setSubmitLoading(false);
    }
  };

  if (loading && !cart && !isSuccessModalOpen) {
    return (
      <div className="flex justify-center items-center min-h-100">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Lọc sản phẩm theo selectedItemIds
  const filteredItems = cart
    ? cart.items.filter(item => selectedItemIds.length === 0 || selectedItemIds.includes(item.idCartItem))
    : [];

  const filteredSubTotal = filteredItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const filteredTotalAmount = filteredItems.reduce((acc, item) => acc + item.itemTotal, 0);
  const filteredDiscountAmount = filteredSubTotal - filteredTotalAmount;
  const filteredTotalQuantity = filteredItems.reduce((acc, item) => acc + item.quantity, 0);

  const filteredCart: CartDto | null = cart
    ? {
      idCart: cart.idCart,
      items: filteredItems,
      subTotal: filteredSubTotal,
      discountAmount: filteredDiscountAmount,
      totalAmount: filteredTotalAmount,
    }
    : null;

  const hasItems = filteredCart && filteredCart.items.length > 0;

  if (!hasItems && !isSuccessModalOpen) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-3xl text-center">
        <div className="bg-surface-container-lowest/80 backdrop-blur-xl rounded-3xl p-12 shadow-xl border border-outline-variant/30 w-full flex flex-col items-center justify-center min-h-[400px]">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            <ShoppingBag className="w-12 h-12 text-primary" />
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
      </div>
    );
  }

  const totalQuantity = filteredTotalQuantity;

  return (
    <div className="container mx-auto px-4 py-8 sm:py-12 max-w-7xl">
      <Link
        href={ROUTES.CART}
        className="inline-flex items-center gap-2 text-secondary-container! hover:text-primary transition mb-8 font-medium bg-surface-container-lowest/50 hover:bg-surface-container-lowest backdrop-blur-md px-5 py-2.5 rounded-full border border-secondary-container shadow-sm w-fit"
      >
        <ArrowLeft className="w-5 h-5" />
        {APP_TEXT.CHECKOUT.RETURN_TO_CART}
      </Link>

      <form onSubmit={handlePlaceOrder} className="flex flex-col gap-8">
        {/* Shipping Form */}
        <div className="bg-surface-container-lowest/80 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-outline-variant/50 shadow-xl">
          <h2 className="text-2xl font-black text-primary mb-6 pb-4 border-b border-outline-variant/40">
            {APP_TEXT.CHECKOUT.PAGE_TITLE}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-semibold text-on-surface-variant mb-1.5">
                {APP_TEXT.CHECKOUT.FULL_NAME}
              </label>
              <Input
                size="large"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  validateField('fullName', e.target.value);
                }}
                placeholder={APP_TEXT.CHECKOUT.FULL_NAME_PLACEHOLDER}
                status={errors.fullName ? 'error' : undefined}
                className="w-full"
              />
              {errors.fullName && <p className="text-error text-xs mt-1">{errors.fullName}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-on-surface-variant mb-1.5">
                {APP_TEXT.CHECKOUT.PHONE}
              </label>
              <Input
                size="large"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  validateField('phone', e.target.value);
                }}
                placeholder={APP_TEXT.CHECKOUT.PHONE_PLACEHOLDER}
                status={errors.phone ? 'error' : undefined}
                className="w-full"
              />
              {errors.phone && <p className="text-error text-xs mt-1">{errors.phone}</p>}
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold text-on-surface-variant mb-1.5">
              {APP_TEXT.CHECKOUT.EMAIL}
            </label>
            <Input
              size="large"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                validateField('email', e.target.value);
              }}
              placeholder={APP_TEXT.CHECKOUT.EMAIL_PLACEHOLDER}
              status={errors.email ? 'error' : undefined}
              className="w-full"
            />
            {errors.email && <p className="text-error text-xs mt-1">{errors.email}</p>}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold text-on-surface-variant mb-1.5">
              {APP_TEXT.CHECKOUT.ADDRESS}
            </label>
            <Input
              size="large"
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                validateField('address', e.target.value);
              }}
              placeholder={APP_TEXT.CHECKOUT.ADDRESS_PLACEHOLDER}
              status={errors.address ? 'error' : undefined}
              className="w-full"
            />
            {errors.address && <p className="text-error text-xs mt-1">{errors.address}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-on-surface-variant mb-1.5">
              {APP_TEXT.CHECKOUT.NOTE}
            </label>
            <Input.TextArea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={APP_TEXT.CHECKOUT.NOTE_PLACEHOLDER}
              rows={3}
              className="w-full resize-none"
            />
          </div>
        </div>

        {/* Order Details */}
        <div className="bg-surface-container-lowest/80 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-outline-variant/50 shadow-xl">
          <h2 className="text-2xl font-black text-primary mb-6 pb-4 border-b border-outline-variant/40">
            {APP_TEXT.CHECKOUT.ORDER_DETAILS_TITLE}
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-outline-variant">
                  <th className="pb-3 font-semibold text-on-surface-variant">{APP_TEXT.CHECKOUT.HEADER_PRODUCT}</th>
                  <th className="pb-3 font-semibold text-on-surface-variant text-center">{APP_TEXT.CHECKOUT.HEADER_UNIT_PRICE}</th>
                  <th className="pb-3 font-semibold text-on-surface-variant text-center">{APP_TEXT.CHECKOUT.HEADER_QUANTITY}</th>
                  <th className="pb-3 font-semibold text-on-surface-variant text-center">{APP_TEXT.CHECKOUT.TOTAL_LABEL}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filteredCart?.items.map((item) => (
                  <tr key={item.idCartItem}>
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 relative bg-surface-container rounded border border-outline-variant shrink-0">
                          {item.productImage ? (
                            <Image src={item.productImage} alt={item.productName} fill className="object-cover rounded" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-on-surface-variant text-xs">{APP_TEXT.CART.NO_IMAGE}</div>
                          )}
                        </div>
                        <div>
                          <h3 className="font-bold text-on-surface text-sm line-clamp-2">{item.productName}</h3>
                          <p className="text-xs text-on-surface-variant mt-1">{APP_TEXT.CART.SKU_LABEL} {item.productSku}</p>
                          <span className="inline-block mt-1 text-[10px] font-semibold px-1.5 py-0.5 bg-primary/10 text-primary rounded">
                            {item.isWholesale ? APP_TEXT.CART.TYPE_WHOLESALE : APP_TEXT.CART.TYPE_RETAIL}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 text-center align-middle">
                      <div className="flex flex-col items-center">
                        <span className="text-lg font-bold text-on-surface">{formatVnd(item.promotionPrice)}</span>
                        {item.price > item.promotionPrice && (
                          <span className="text-sm text-on-surface-variant line-through">{formatVnd(item.price)}</span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 text-center text-on-surface align-middle">
                      {item.quantity}
                    </td>
                    <td className="py-4 text-center font-bold text-on-surface align-middle">
                      {formatVnd(item.itemTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payment Method and Totals in same row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Payment Method */}
          <div className="bg-surface-container-lowest/80 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-outline-variant/50 shadow-xl h-full flex flex-col gap-5">
            <h2 className="text-2xl font-black text-primary pb-4 border-b border-outline-variant/40">
              {APP_TEXT.CHECKOUT.PAYMENT_METHOD_TITLE}
            </h2>

            <div
              className={`border-2 rounded-2xl p-5 flex items-center justify-between cursor-pointer transition-all duration-300 ${paymentMethod === 'COD' ? 'border-primary bg-primary/5 shadow-md transform -translate-y-0.5' : 'border-outline-variant/50 hover:border-primary/50 hover:bg-surface-container-lowest hover:shadow-sm'}`}
              onClick={() => setPaymentMethod('COD')}
            >
              <div className="flex items-start gap-4">
                <Radio
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  className="self-center shrink-0"
                />
                <div>
                  <h3 className={`font-bold text-lg transition-colors ${paymentMethod === 'COD' ? 'text-primary' : 'text-on-surface'}`}>{APP_TEXT.CHECKOUT.PAYMENT_COD_NAME}</h3>
                  <p className="text-sm text-on-surface-variant mt-1">{APP_TEXT.CHECKOUT.PAYMENT_COD_DESC}</p>
                </div>
              </div>
              <ShieldCheck className={`w-8 h-8 shrink-0 transition-colors opacity-80 ${paymentMethod === 'COD' ? 'text-primary' : 'text-on-surface-variant'}`} />
            </div>

            <div
              className={`border-2 rounded-2xl p-5 flex items-center justify-between cursor-pointer transition-all duration-300 ${paymentMethod === 'VNPAY' ? 'border-primary bg-primary/5 shadow-md transform -translate-y-0.5' : 'border-outline-variant/50 hover:border-primary/50 hover:bg-surface-container-lowest hover:shadow-sm'}`}
              onClick={() => setPaymentMethod('VNPAY')}
            >
              <div className="flex items-start gap-4">
                <Radio
                  checked={paymentMethod === 'VNPAY'}
                  onChange={() => setPaymentMethod('VNPAY')}
                  className="self-center shrink-0"
                />
                <div>
                  <h3 className={`font-bold text-lg transition-colors ${paymentMethod === 'VNPAY' ? 'text-primary' : 'text-on-surface'}`}>{APP_TEXT.CHECKOUT.PAYMENT_VNPAY_NAME}</h3>
                  <p className="text-sm text-on-surface-variant mt-1">{APP_TEXT.CHECKOUT.PAYMENT_VNPAY_DESC}</p>
                </div>
              </div>
              <CreditCard className={`w-8 h-8 shrink-0 transition-colors opacity-80 ${paymentMethod === 'VNPAY' ? 'text-primary' : 'text-on-surface-variant'}`} />
            </div>
          </div>

          {/* Totals Summary */}
          <div className="bg-gradient-to-b from-surface-container-lowest to-surface-container/30 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-outline-variant/50 shadow-2xl flex flex-col justify-center space-y-5 h-full">
            <div className="flex justify-between text-sm sm:text-base text-on-surface-variant">
              <span>{APP_TEXT.CHECKOUT.SUBTOTAL_LABEL.replace('{count}', totalQuantity.toString())}</span>
              <span className="font-semibold text-on-surface">{formatVnd(filteredCart?.subTotal || 0)}</span>
            </div>

            {(filteredCart?.discountAmount || 0) > 0 && (
              <div className="flex justify-between text-sm font-semibold text-tertiary">
                <span>{APP_TEXT.CHECKOUT.DISCOUNT_LABEL}</span>
                <span>-{formatVnd(filteredCart?.discountAmount || 0)}</span>
              </div>
            )}

            <div className="flex justify-between text-sm text-on-surface-variant">
              <span>{APP_TEXT.CHECKOUT.SHIPPING_LABEL}</span>
              <span className="font-semibold text-tertiary">{APP_TEXT.CART.SHIPPING_FREE}</span>
            </div>

            <div className="border-t border-outline-variant/40 pt-5 space-y-1">
              <div className="flex justify-between items-end">
                <span className="text-on-surface-variant font-bold text-lg whitespace-pre-line leading-tight">{APP_TEXT.CHECKOUT.TOTAL_LABEL}</span>
                <span className="text-4xl sm:text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary drop-shadow-sm">{formatVnd(filteredCart?.totalAmount || 0)}</span>
              </div>
              <p className="text-right text-sm text-tertiary font-medium">{APP_TEXT.CHECKOUT.VAT_INCLUDED}</p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-center mt-4">
          <Button
            htmlType="submit"
            loading={submitLoading}
            size="large"
            className="w-full md:w-[400px] h-14 !rounded-full !text-lg !font-bold flex items-center justify-center !border-none !text-on-primary hover:!text-white !bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5 transition-all duration-300 disabled:!opacity-50 disabled:!cursor-not-allowed disabled:!transform-none disabled:!shadow-none"
          >
            <span>{APP_TEXT.CHECKOUT.ORDER_BTN}</span>
            {!submitLoading && <ArrowRight className="w-5 h-5 ml-2" />}
          </Button>
        </div>
      </form>

      {/* Success Modal */}
      {isSuccessModalOpen && createdOrder && (
        <div className="fixed inset-0 w-screen h-screen z-50 flex items-center justify-center p-4 bg-inverse-surface/60 backdrop-blur-sm">
          <div className="bg-surface-container-lowest rounded-2xl w-full max-w-md min-w-[320px] sm:min-w-[448px] p-8 border border-outline-variant shadow-high text-center transition-all duration-300">
            <CheckCircle2 className="w-16 h-16 text-tertiary mx-auto mb-4" />

            <h2 className="text-2xl font-black text-tertiary mb-2">
              {APP_TEXT.CHECKOUT.SUCCESS_MODAL_TITLE}
            </h2>
            <p className="text-sm text-on-surface-variant mb-6 leading-relaxed">
              {APP_TEXT.CHECKOUT.SUCCESS_MODAL_DESC}
            </p>

            <div className="bg-surface-container-low rounded-xl p-4 mb-8 text-left border border-outline-variant space-y-2.5">
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">{APP_TEXT.CHECKOUT.SUCCESS_MODAL_ORDER_CODE}:</span>
                <span className="font-bold text-on-surface">{createdOrder.orderCode || '-'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">{APP_TEXT.CHECKOUT.EMAIL}:</span>
                <span className="font-bold text-on-surface truncate max-w-60">{createdOrder.receiverEmail || '-'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">{APP_TEXT.CHECKOUT.SUCCESS_MODAL_TOTAL}:</span>
                <span className="font-bold text-primary">{formatVnd(createdOrder.totalPrice || 0)}</span>
              </div>
              {createdOrder.orderType === 'VNPAY' && (
                <div className="flex justify-between text-sm">
                  <span className="text-on-surface-variant">{APP_TEXT.CHECKOUT.PAYMENT_LABEL}</span>
                  <span className="font-bold text-tertiary">{APP_TEXT.CHECKOUT.PAYMENT_STATUS_VNPAY_PAID}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <Button
                type="primary"
                size="large"
                onClick={() => {
                  setIsSuccessModalOpen(false);
                  router.push(ROUTES.ORDERS);
                }}
                className="w-full font-bold h-12 rounded-xl flex items-center justify-center gap-2"
                icon={<ClipboardList className="w-5 h-5" />}
              >
                {APP_TEXT.CHECKOUT.SUCCESS_MODAL_GO_ORDERS}
              </Button>
              <Button
                size="large"
                onClick={() => {
                  setIsSuccessModalOpen(false);
                  router.push(ROUTES.HOME);
                }}
                className="w-full font-semibold h-12 rounded-xl bg-surface-container-high hover:bg-surface-container-highest border-none"
              >
                {APP_TEXT.CHECKOUT.SUCCESS_MODAL_GO_HOME}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

