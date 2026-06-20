'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { orderService, OrderDto } from '@/services/order-service';
import { cartService } from '@/services/cart-service';
import { authService } from '@/services/auth-service';
import { ClipboardList, Calendar, MapPin, CreditCard, CheckCircle2, ShoppingBag, XCircle, Trash2, RotateCcw } from 'lucide-react';
import { formatVnd } from '@/utils/format';
import { APP_TEXT } from '@/constants/text';
import { ROUTES } from '@/constants/routes';
import { Button } from 'antd';
import { userReviewService } from '@/services/user/review.service';
import { ReviewDTO } from '@/services/admin/review-service';
import UserReviewModal from '@/components/features/orders/user-review-modal';

export function OrdersContent() {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderDto[]>([]);
  const [reviews, setReviews] = useState<ReviewDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<number>(0); // 0: All, 1: Pending, 2: Confirmed, 3: Shipping, 4: Completed, 5: Cancelled, 6: Refunded
  const [actionLoadingMap, setActionLoadingMap] = useState<Record<number, boolean>>({});
  const [rebuyLoadingMap, setRebuyLoadingMap] = useState<Record<number, boolean>>({});

  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [selectedOrderDetailId, setSelectedOrderDetailId] = useState<number | null>(null);
  const [selectedReview, setSelectedReview] = useState<ReviewDTO | null>(null);
  const [selectedProductName, setSelectedProductName] = useState('');

  const fetchOrdersAndReviews = useCallback(async () => {
    try {
      setLoading(true);
      const [ordersData, reviewsData] = await Promise.all([
        orderService.getOrders(),
        userReviewService.getUserReviews(0, 100)
      ]);
      setOrders(ordersData);
      setReviews(reviewsData.content);
    } catch (error) {
      console.error(APP_TEXT.ORDERS.FETCH_ORDERS_ERROR_LOG, error);
    } finally {
      setLoading(false);
    }
  }, []);

  const isWithinReviewPeriod = (statusDateStr: string | undefined) => {
    if (!statusDateStr) return false;
    const statusDate = new Date(statusDateStr);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - statusDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 7;
  };

  const getReviewForProduct = (orderId: number, productId: number) => {
    return reviews.find(r => r.orderId === orderId && r.productId === productId);
  };

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      router.push(ROUTES.LOGIN);
      return;
    }

    queueMicrotask(() => {
      void fetchOrdersAndReviews();
    });
  }, [fetchOrdersAndReviews, router]);

  const handleCancelOrder = async (orderId: number) => {
    if (!confirm(APP_TEXT.ORDERS.CANCEL_ORDER_CONFIRM)) return;

    try {
      setActionLoadingMap(prev => ({ ...prev, [orderId]: true }));
      await orderService.cancelOrder(orderId);
      alert(APP_TEXT.ORDERS.CANCEL_SUCCESS);
      fetchOrdersAndReviews();
    } catch (error) {
      console.error(APP_TEXT.ORDERS.CANCEL_ERROR, error);
      alert(APP_TEXT.ORDERS.CANCEL_ERROR);
    } finally {
      setActionLoadingMap(prev => ({ ...prev, [orderId]: false }));
    }
  };

  const handleRebuy = async (order: OrderDto) => {
    try {
      setRebuyLoadingMap(prev => ({ ...prev, [order.idOrder]: true }));
      for (const item of order.details) {
        await cartService.addToCart(item.productId, item.quantity);
      }
      router.push(ROUTES.CART);
    } catch (error) {
      console.error(APP_TEXT.ORDERS.REBUY_ERROR_LOG, error);
      alert(APP_TEXT.ORDERS.REBUY_ERROR_ALERT);
    } finally {
      setRebuyLoadingMap(prev => ({ ...prev, [order.idOrder]: false }));
    }
  };

  const tabs = [
    { id: 0, label: APP_TEXT.ORDERS.TAB_ALL },
    { id: 1, label: APP_TEXT.ORDERS.TAB_PENDING },
    { id: 2, label: APP_TEXT.ORDERS.TAB_CONFIRMED },
    { id: 3, label: APP_TEXT.ORDERS.TAB_SHIPPING },
    { id: 4, label: APP_TEXT.ORDERS.TAB_COMPLETED },
    { id: 5, label: APP_TEXT.ORDERS.TAB_CANCELLED },
    // { id: 6, label: APP_TEXT.ORDERS.TAB_REFUNDED },
  ];

  // Filter orders based on active tab
  const filteredOrders = orders.filter(order => {
    if (activeTab === 0) return true;
    return order.status === activeTab;
  });

  const getStatusBadgeClass = (status: number) => {
    switch (status) {
      case 1: // Pending
        return 'bg-primary/10 text-primary border border-primary/20';
      case 2: // Confirmed/Processing
        return 'bg-blue-600/10 text-blue-600 border border-blue-600/20';
      case 3: // Shipping
        return 'bg-orange/10 text-orange border border-orange/20';
      case 4: // Completed
        return 'bg-success-green/10 text-success-green border border-success-green/20';
      case 5: // Cancelled
        return 'bg-outline-variant text-on-surface-variant border border-outline-variant';
      // case 6: // Refunded
      //   return 'bg-error/10 text-error border border-error/20';
      default:
        return 'bg-outline text-on-surface';
    }
  };

  const getStatusText = (status: number) => {
    switch (status) {
      case 1: return APP_TEXT.ORDERS.STATUS_PENDING;
      case 2: return APP_TEXT.ORDERS.STATUS_CONFIRMED;
      case 3: return APP_TEXT.ORDERS.STATUS_SHIPPING;
      case 4: return APP_TEXT.ORDERS.STATUS_COMPLETED;
      case 5: return APP_TEXT.ORDERS.STATUS_CANCELLED;
      //case 6: return APP_TEXT.ORDERS.STATUS_REFUNDED;
      default: return APP_TEXT.ORDERS.STATUS_PROCESSING;
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  if (loading && orders.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-100">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-on-surface mb-2">{APP_TEXT.ORDERS.PAGE_TITLE}</h1>
        <p className="text-on-surface-variant">{APP_TEXT.ORDERS.PAGE_SUBTITLE}</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-outline-variant mb-8 bg-surface-container-lowest rounded-xl p-1 flex flex-wrap gap-1 shadow-sm">
        {tabs.map((tab) => (
          <Button
            key={tab.id}
            type={activeTab === tab.id ? 'primary' : 'text'}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 h-10 rounded-lg text-sm font-bold transition whitespace-nowrap ${activeTab === tab.id
              ? 'shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
              }`}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-2xl p-12 text-center shadow-sm border border-outline-variant">
          <ClipboardList className="w-16 h-16 text-on-surface-variant/40 mx-auto mb-4" />
          <p className="text-on-surface-variant mb-6 text-lg">{APP_TEXT.ORDERS.EMPTY_ORDERS}</p>
          <Button
            type="primary"
            onClick={() => router.push(ROUTES.HOME)}
            className=" px-8 rounded-xl font-bold shadow-sm"
          >
            {APP_TEXT.ORDERS.GO_SHOPPING}
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map((order) => (
            <div
              key={order.idOrder}
              className="bg-surface-container-lowest rounded-2xl border border-outline-variant shadow-sm overflow-hidden"
            >
              {/* Order Card Header */}
              <div className="bg-surface-container-low px-6 py-4 border-b border-outline-variant flex flex-wrap justify-between items-center gap-4">
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-black uppercase ${getStatusBadgeClass(order.status)}`}>
                    {getStatusText(order.status)}
                  </span>
                  <span className="font-bold text-on-surface text-lg">
                    {APP_TEXT.ORDERS.ORDER_CODE_LABEL} #{order.orderCode}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm text-on-surface-variant">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Calendar className="w-4 h-4 text-primary" />
                    {formatDate(order.createDate)}
                  </span>
                  {order.status === 1 && (
                    <Button
                      danger
                      type="primary"
                      onClick={() => handleCancelOrder(order.idOrder)}
                      loading={actionLoadingMap[order.idOrder]}
                      className="bg-error! rounded-xl font-bold h-8 text-xs px-4"
                      icon={!actionLoadingMap[order.idOrder] && <XCircle className="w-3.5 h-3.5" />}
                    >
                      {APP_TEXT.ORDERS.CANCEL_ORDER_BTN}
                    </Button>
                  )}
                </div>
              </div>

              {/* Order Card Body */}
              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-outline-variant">
                {/* Product Detail Items & Stepper */}
                <div className="col-span-1 lg:col-span-8 p-6 space-y-6">
                  {/* Progress Tracker Stepper (Only for normal order flow statuses) */}
                  {order.status <= 4 && (
                    <div className="relative py-4">
                      {/* Line Background */}
                      <div className="absolute top-1/2 left-0 right-0 h-1 bg-outline-variant -translate-y-1/2 rounded z-0" />
                      {/* Active Line Fill */}
                      <div
                        className="absolute top-1/2 left-0 h-1 bg-primary -translate-y-1/2 rounded z-0 transition-all duration-500"
                        style={{
                          width: `${order.status === 1 ? '16%' :
                            order.status === 2 ? '50%' :
                              order.status === 3 ? '83%' : '100%'
                            }`
                        }}
                      />

                      <div className="relative z-10 flex justify-between">
                        {/* Step 1: Chờ xác nhận */}
                        <div className="flex flex-col items-center">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold border-2 transition ${order.status >= 1 ? 'bg-primary border-primary text-on-primary' : 'bg-surface border-outline-variant text-on-surface-variant'
                            }`}>
                            1
                          </div>
                          <span className={`text-xs font-bold mt-2 ${order.status >= 1 ? 'text-primary' : 'text-on-surface-variant'}`}>
                            {APP_TEXT.ORDERS.TRACKER_PENDING}
                          </span>
                        </div>

                        {/* Step 2: Đã xác nhận */}
                        <div className="flex flex-col items-center">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold border-2 transition ${order.status >= 2 ? 'bg-primary border-primary text-on-primary' : 'bg-surface border-outline-variant text-on-surface-variant'
                            }`}>
                            2
                          </div>
                          <span className={`text-xs font-bold mt-2 ${order.status >= 2 ? 'text-primary' : 'text-on-surface-variant'}`}>
                            {APP_TEXT.ORDERS.TRACKER_CONFIRMED}
                          </span>
                        </div>

                        {/* Step 3: Đang vận chuyển */}
                        <div className="flex flex-col items-center">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold border-2 transition ${order.status >= 3 ? 'bg-primary border-primary text-on-primary' : 'bg-surface border-outline-variant text-on-surface-variant'
                            }`}>
                            3
                          </div>
                          <span className={`text-xs font-bold mt-2 ${order.status >= 3 ? 'text-primary' : 'text-on-surface-variant'}`}>
                            {APP_TEXT.ORDERS.TRACKER_SHIPPING}
                          </span>
                        </div>

                        {/* Step 4: Đã hoàn thành */}
                        <div className="flex flex-col items-center">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold border-2 transition ${order.status >= 4 ? 'bg-primary border-primary text-on-primary' : 'bg-surface border-outline-variant text-on-surface-variant'
                            }`}>
                            4
                          </div>
                          <span className={`text-xs font-bold mt-2 ${order.status >= 4 ? 'text-primary' : 'text-on-surface-variant'}`}>
                            {APP_TEXT.ORDERS.TRACKER_COMPLETED}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Product items sub-list */}
                  <div className="divide-y divide-outline-variant border-t border-b border-outline-variant">
                    {order.details.map((item) => (
                      <div key={item.idOrderDetail} className="py-4 flex gap-4 items-center">
                        <div className="w-16 h-16 relative bg-surface-container rounded border border-outline-variant shrink-0">
                          {item.productImage ? (
                            <Image src={item.productImage} alt={item.productName} fill sizes="64px" className="object-cover rounded" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-on-surface-variant text-xs">{APP_TEXT.CART.NO_IMAGE}</div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-on-surface text-sm line-clamp-2">{item.productName}</h4>
                          <p className="text-xs text-on-surface-variant mt-0.5">{APP_TEXT.CART.SKU_LABEL} {item.productSku}</p>
                          <div className="flex justify-between items-center mt-1">
                            <span className="text-xs text-on-surface-variant">
                              {APP_TEXT.ORDERS.QUANTITY_LABEL} <strong className="text-on-surface font-semibold">{item.quantity}</strong>
                            </span>
                            <span className="font-bold text-on-surface text-sm">
                              {formatVnd(item.lineTotal)}
                            </span>
                          </div>

                          {order.status === 4 && (
                            <div className="mt-3 flex justify-end">
                              {(() => {
                                const existingReview = getReviewForProduct(order.idOrder, item.productId);
                                const canReview = isWithinReviewPeriod(order.statusDate);

                                if (!existingReview) {
                                  if (canReview) {
                                    return (
                                      <Button
                                        size="small"
                                        type="primary"
                                        ghost
                                        onClick={() => {
                                          setSelectedOrderDetailId(item.idOrderDetail);
                                          setSelectedReview(null);
                                          setSelectedProductName(item.productName);
                                          setIsReviewModalOpen(true);
                                        }}
                                        className="rounded-lg text-xs"
                                      >
                                        {APP_TEXT.USER_REVIEW.BTN_REVIEW}
                                      </Button>
                                    );
                                  }
                                  return null;
                                } else {
                                  if (canReview) {
                                    return (
                                      <Button
                                        size="small"
                                        type="default"
                                        onClick={() => {
                                          setSelectedOrderDetailId(item.idOrderDetail);
                                          setSelectedReview(existingReview);
                                          setSelectedProductName(item.productName);
                                          setIsReviewModalOpen(true);
                                        }}
                                        className="rounded-lg text-xs font-medium"
                                      >
                                        {APP_TEXT.USER_REVIEW.BTN_EDIT_REVIEW}
                                      </Button>
                                    );
                                  } else {
                                    return (
                                      <span className="text-xs text-success-green flex items-center gap-1 font-medium bg-success-green/10 px-2 py-1 rounded">
                                        <CheckCircle2 className="w-3.5 h-3.5" /> {APP_TEXT.USER_REVIEW.REVIEW_COMPLETED}
                                      </span>
                                    );
                                  }
                                }
                              })()}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Shipping Info & Totals Summary */}
                <div className="col-span-1 lg:col-span-4 p-6 space-y-6 bg-surface-container-low/40">
                  {/* Shipping Info */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-black uppercase tracking-wider text-on-surface-variant flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-primary" />
                      {APP_TEXT.ORDERS.SHIPPING_ADDRESS_TITLE}
                    </h4>
                    <div className="text-sm space-y-1">
                      <p className="font-bold text-on-surface">{order.receiverName}</p>
                      <p className="text-on-surface-variant">{order.shippingAddress}</p>
                      <p className="text-on-surface-variant font-medium">{order.receiverPhone}</p>
                    </div>
                  </div>

                  {/* Payment Info */}
                  <div className="space-y-3 border-t border-outline-variant pt-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-on-surface-variant flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-primary" />
                      {APP_TEXT.ORDERS.PAYMENT_TITLE}
                    </h4>
                    <div className="text-sm space-y-1">
                      <p className="font-semibold text-on-surface">
                        {order.orderType === 'COD' ? APP_TEXT.ORDERS.PAYMENT_METHOD_COD : order.orderType}
                      </p>
                      <span className={`inline-block px-2 py-0.5 text-xs font-bold rounded ${order.status === 4
                        ? 'bg-success-green/15 text-success-green'
                        : 'bg-orange/15 text-orange'
                        }`}>
                        {order.status === 4 ? APP_TEXT.ORDERS.PAYMENT_STATUS_PAID : APP_TEXT.ORDERS.PAYMENT_STATUS_UNPAID}
                      </span>
                    </div>
                  </div>

                  {/* Pricing Details */}
                  <div className="space-y-2 border-t border-outline-variant pt-4 text-sm">
                    <div className="flex justify-between text-on-surface-variant">
                      <span>{APP_TEXT.ORDERS.SUBTOTAL_LABEL}</span>
                      <span className="font-semibold text-on-surface">{formatVnd(order.subtotal)}</span>
                    </div>
                    {order.discountPrice > 0 && (
                      <div className="flex justify-between text-tertiary">
                        <span>{APP_TEXT.ORDERS.DISCOUNT_LABEL}</span>
                        <span className="font-semibold">-{formatVnd(order.discountPrice)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-on-surface-variant">
                      <span>{APP_TEXT.ORDERS.SHIPPING_LABEL}</span>
                      <span className="font-semibold text-tertiary">{APP_TEXT.ORDERS.SHIPPING_FREE}</span>
                    </div>
                    <div className="flex justify-between items-end border-t border-outline-variant pt-3 text-md">
                      <span className="font-bold text-on-surface">{APP_TEXT.ORDERS.TOTAL_LABEL}</span>
                      <span className="text-xl font-black text-primary">{formatVnd(order.totalPrice)}</span>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button
                      type="primary"
                      onClick={() => handleRebuy(order)}
                      loading={rebuyLoadingMap[order.idOrder]}
                      className="flex-1 font-bold shadow-sm text-sm"
                      icon={!rebuyLoadingMap[order.idOrder] && <RotateCcw className="w-4 h-4" />}
                    >
                      {APP_TEXT.ORDERS.REBUY_BTN}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <UserReviewModal
        open={isReviewModalOpen}
        orderDetailId={selectedOrderDetailId}
        existingReview={selectedReview}
        productName={selectedProductName}
        onCancel={() => {
          setIsReviewModalOpen(false);
          setSelectedReview(null);
          setSelectedOrderDetailId(null);
        }}
        onSuccess={() => {
          setIsReviewModalOpen(false);
          setSelectedReview(null);
          setSelectedOrderDetailId(null);
          fetchOrdersAndReviews();
        }}
      />
    </div>
  );
}
