'use client';

import React, { useEffect, useState } from 'react';
import { App, Input, DatePicker, Pagination, Badge } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { APP_TEXT } from '@/constants/text';
import { adminOrderService, AdminOrderOverviewDTO } from '@/services/admin/order-service';
import { OrderDto } from '@/services/order-service';
import OrderOverview from '@/components/admin/orders/order-overview';
import OrderTable from '@/components/admin/orders/order-table';
import OrderDetailModal from '@/components/admin/orders/order-detail-modal';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

export default function AdminOrdersPage() {
  const { message } = App.useApp();

  // Data State
  const [overview, setOverview] = useState<AdminOrderOverviewDTO | null>(null);
  const [orders, setOrders] = useState<OrderDto[]>([]);
  const [totalItems, setTotalItems] = useState(0);

  // Loading State
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // Filter & Pagination State
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<number | undefined>(1);
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);

  // Modal State
  const [selectedOrder, setSelectedOrder] = useState<OrderDto | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchOverview = async () => {
    // Defer state update to avoid synchronous setState in useEffect warning
    Promise.resolve().then(() => setLoadingOverview(true));
    try {
      const data = await adminOrderService.getOverview();
      setOverview(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingOverview(false);
    }
  };

  const fetchOrders = async () => {
    // Defer state update to avoid synchronous setState in useEffect warning
    Promise.resolve().then(() => setLoadingOrders(true));
    try {
      const res = await adminOrderService.getOrders({
        page,
        pageSize: 10,
        status,
        keyword: keyword || undefined,
        startDate: dateRange?.[0],
        endDate: dateRange?.[1],
      });
      setOrders(res.content || []);
      setTotalItems(res.totalElements || 0);
    } catch (error) {
      message.error(APP_TEXT.ADMIN_ORDER.FETCH_ERROR);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [page, keyword, status, dateRange]);

  const handleDateChange = (dates: unknown, dateStrings: [string, string]) => {
    if (dates) {
      setDateRange(dateStrings);
    } else {
      setDateRange(null);
    }
    setPage(1);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setKeyword(e.target.value);
    setPage(1);
  };

  const openDetailModal = (order: OrderDto) => {
    setSelectedOrder(order);
    setIsModalOpen(true);
  };

  const handleRefresh = () => {
    fetchOverview();
    fetchOrders();
  };

  const tabs = [
    { label: APP_TEXT.ADMIN_ORDER.TAB_PENDING, value: 1 },
    { label: APP_TEXT.ADMIN_ORDER.TAB_CONFIRMED, value: 2 },
    { label: APP_TEXT.ADMIN_ORDER.TAB_SHIPPING, value: 3 },
    { label: APP_TEXT.ADMIN_ORDER.TAB_COMPLETED, value: 4 },
    { label: APP_TEXT.ADMIN_ORDER.TAB_CANCELLED, value: 5 },
  ];

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-on-surface">{APP_TEXT.ADMIN_ORDER.PAGE_TITLE}</h1>
        <p className="text-on-surface-variant text-sm mt-1">{APP_TEXT.ADMIN_ORDER.PAGE_SUBTITLE}</p>
      </div>

      {/* Overview Stats */}
      <OrderOverview data={overview} loading={loadingOverview} />

      {/* Filters and List */}
      <div className="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant mt-6 overflow-hidden">
        {/* Filters Row */}
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 bg-surface-container-lowest border-b border-outline-variant">
          <div className="w-full sm:flex-1 sm:min-w-[200px] sm:max-w-md">
            <Input
              prefix={<SearchOutlined className="text-outline" />}
              placeholder={APP_TEXT.ADMIN_ORDER.SEARCH_PLACEHOLDER}
              value={keyword}
              onChange={handleSearch}
              className="w-full rounded-xl h-11 border-outline-variant hover:border-primary focus:border-primary"
              allowClear
            />
          </div>
          <div className="w-full sm:flex-none">
            <RangePicker
              format="DD/MM/YYYY"
              onChange={handleDateChange}
              className="w-full sm:w-auto rounded-xl h-11 border-outline-variant hover:border-primary focus:border-primary"
            />
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto px-6 pt-3 bg-surface-container-low scrollbar-hide border-b border-outline-variant">
          {tabs.map((tab) => {
            const getTabCount = (val: number) => {
              if (!overview) return 0;
              switch (val) {
                case 1: return overview.pendingCount;
                case 2: return overview.confirmedCount;
                case 3: return overview.shippingCount;
                case 4: return overview.completedCount;
                case 5: return overview.cancelledCount;
                default: return 0;
              }
            };
            const count = status === tab.value ? totalItems : getTabCount(tab.value as number);

            return (
              <div
                key={tab.value || 'all'}
                className={`px-4 py-2 cursor-pointer whitespace-nowrap border-b-2 transition-colors ${status === tab.value
                    ? 'border-primary text-primary font-semibold'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface'
                  }`}
                onClick={() => { setStatus(tab.value); setPage(1); }}
              >
                {tab.label}
                <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${status === tab.value ? 'bg-primary text-white' : 'bg-surface-variant text-on-surface-variant'
                  }`}>
                  {count}
                </span>
              </div>
            );
          })}
        </div>

        {/* Table */}
        <OrderTable
          orders={orders}
          loading={loadingOrders}
          onViewDetail={openDetailModal}
        />

        {/* Pagination */}
        {!loadingOrders && orders.length > 0 && (
          <div className="bg-surface-container px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="text-sm text-on-surface-variant">
              {APP_TEXT.ADMIN_ORDER.SHOWING_PAGINATION
                .replace('{start}', String((page - 1) * 10 + 1))
                .replace('{end}', String(Math.min(page * 10, totalItems)))
                .replace('{total}', String(totalItems))}
            </div>

            <Pagination
              current={page}
              total={totalItems}
              pageSize={10}
              onChange={setPage}
              showSizeChanger={false}
            />
          </div>
        )}
      </div>

      <OrderDetailModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        order={selectedOrder}
        onUpdate={handleRefresh}
      />
    </div>
  );
}
