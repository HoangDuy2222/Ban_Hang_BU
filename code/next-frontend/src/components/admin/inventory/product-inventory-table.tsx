import React, { useState } from 'react';
import { Table, Input, Select, Button, Tag, Space, Tabs } from 'antd';
import { SearchOutlined, PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import { APP_TEXT } from '@/constants/text';
import dayjs from 'dayjs';

const { Option } = Select;

interface InventoryProduct {
  productId: number;
  name: string;
  sku: string;
  stockQuantity: number;
  soldQuantity: number;
  lastUpdated: string;
}

interface ProductInventoryTableProps {
  products: InventoryProduct[];
  loading: boolean;
  onSearch: (keyword: string) => void;
  onSort: (sort: string) => void;
  onAddStock: (product: InventoryProduct) => void;
  pagination: { current: number; pageSize: number; total: number };
  onPageChange: (page: number, pageSize: number) => void;
  tabCounts: {
    inStock: number;
    lowStock: number;
    outOfStock: number;
  };
}

export default function ProductInventoryTable({
  products,
  loading,
  onSearch,
  onSort,
  onAddStock,
  pagination,
  onPageChange,
  tabCounts
}: ProductInventoryTableProps) {
  const [activeTab, setActiveTab] = useState('1');

  const filteredProducts = products.filter(p => {
    if (activeTab === '1') return p.stockQuantity > 20; // Còn hàng (> 20)
    if (activeTab === '2') return p.stockQuantity > 0 && p.stockQuantity <= 20; // Sắp hết (1-20)
    if (activeTab === '3') return p.stockQuantity === 0; // Hết hàng
    return true;
  });

  const columns = [
    {
      title: APP_TEXT.ADMIN_INVENTORY.PRODUCT_COLUMNS.PRODUCT_INFO,
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: InventoryProduct) => (
        <div className="py-2">
          <div className="font-bold text-on-surface text-base">{text}</div>
          <div className="text-[11px] text-on-surface-variant mt-1 tracking-wider">
            {APP_TEXT.ADMIN_INVENTORY.PRODUCT_COLUMNS.SKU}: <span className="uppercase font-medium text-outline">{record.sku || 'N/A'}</span>
          </div>
          <div className="flex gap-6 mt-3">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-widest text-on-surface-variant font-semibold">{APP_TEXT.ADMIN_INVENTORY.PRODUCT_COLUMNS.STOCK}</span>
              <span className="font-black text-on-surface mt-0.5">{record.stockQuantity.toLocaleString()} <span className="text-xs font-medium text-on-surface-variant">{APP_TEXT.ADMIN_INVENTORY.PRODUCT_COLUMNS.UNIT_BOX}</span></span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-widest text-on-surface-variant font-semibold">{APP_TEXT.ADMIN_INVENTORY.PRODUCT_COLUMNS.SOLD}</span>
              <span className="font-black text-primary mt-0.5">{record.soldQuantity.toLocaleString()} <span className="text-xs font-medium text-primary/70">{APP_TEXT.ADMIN_INVENTORY.PRODUCT_COLUMNS.UNIT_BOX}</span></span>
            </div>
          </div>
        </div>
      )
    },
    {
      title: APP_TEXT.ADMIN_INVENTORY.PRODUCT_COLUMNS.STATUS,
      key: 'status',
      align: 'center' as const,
      render: (_: unknown, record: InventoryProduct) => {
        if (record.stockQuantity === 0) {
          return (
            <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-error/10 text-error border border-error/20 inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-error"></span>
              {APP_TEXT.ADMIN_INVENTORY.STATUS_OUT_OF_STOCK}
            </span>
          );
        }
        if (record.stockQuantity <= 20) {
          return (
            <div className="flex flex-col items-center gap-2">
              <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-secondary/10 text-secondary border border-secondary/20 inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                {APP_TEXT.ADMIN_INVENTORY.BADGE_LOW_STOCK}
              </span>
              <span className="text-[11px] text-orange font-bold uppercase tracking-wider">{APP_TEXT.ADMIN_INVENTORY.STATUS_LOW_STOCK}</span>
            </div>
          );
        }
        return (
          <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-success-green/10 text-success-green border border-success-green/20 inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-success-green"></span>
            {APP_TEXT.ADMIN_INVENTORY.STATUS_IN_STOCK}
          </span>
        );
      }
    },
    {
      title: APP_TEXT.ADMIN_INVENTORY.PRODUCT_COLUMNS.LAST_UPDATED,
      dataIndex: 'lastUpdated',
      key: 'lastUpdated',
      align: 'right' as const,
      render: (date: string) => (
        <div className="text-right">
          <div className="text-sm font-semibold text-on-surface">{dayjs(date).format('HH:mm')}</div>
          <div className="text-[11px] text-on-surface-variant font-medium mt-0.5">{dayjs(date).format('DD/MM/YYYY')}</div>
        </div>
      )
    },
    {
      title: APP_TEXT.ADMIN_INVENTORY.PRODUCT_COLUMNS.ACTION,
      key: 'action',
      align: 'center' as const,
      render: (_: unknown, record: InventoryProduct) => {
        const isUrgent = record.stockQuantity <= 20;
        return (
          <Button
            type={isUrgent ? 'primary' : 'default'}
            className={`rounded-xl h-10 px-5 font-semibold shadow-sm transition-all hover:-translate-y-0.5 ${isUrgent && record.stockQuantity === 0
              ? "!bg-error hover:!bg-error-container !border-error hover:!border-error !text-on-primary hover:!text-error"
              : isUrgent && record.stockQuantity > 0
                ? "!bg-orange hover:!bg-orange/90 !border-orange !text-on-primary"
                : "!border-tertiary hover:!border-primary text-on-primary! bg-tertiary! hover:bg-primary/10"
              }`}
            icon={isUrgent ? <ExclamationCircleOutlined /> : <PlusOutlined />}
            onClick={() => onAddStock(record)}
          >
            {isUrgent ? APP_TEXT.ADMIN_INVENTORY.BTN_URGENT_IMPORT : APP_TEXT.ADMIN_INVENTORY.BTN_ADD_STOCK}
          </Button>
        );
      }
    }
  ];

  return (
    <div className="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant mt-6 overflow-hidden">
      {/* Tabs */}
      <div className="px-6 pt-3 border-b border-outline-variant bg-surface-container-low overflow-x-auto scrollbar-hide">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          size="large"
          tabBarStyle={{ marginBottom: 0, borderBottom: 'none' }}
          className="font-medium"
          items={[
            { key: '1', label: `${APP_TEXT.ADMIN_INVENTORY.TABS.IN_STOCK} (${tabCounts.inStock})` },
            { key: '2', label: `${APP_TEXT.ADMIN_INVENTORY.TABS.LOW_STOCK} (${tabCounts.lowStock})` },
            { key: '3', label: `${APP_TEXT.ADMIN_INVENTORY.TABS.OUT_OF_STOCK} (${tabCounts.outOfStock})` },
          ]}
        />
      </div>

      {/* Filters */}
      <div className="p-4 sm:p-6 flex flex-wrap gap-4 bg-surface-container-lowest border-b border-outline-variant">
        <div className="flex-1 min-w-[200px]">
          <Input
            placeholder={APP_TEXT.ADMIN_INVENTORY.SEARCH_PLACEHOLDER}
            prefix={<SearchOutlined className="text-outline" />}
            className="w-full rounded-xl h-11 border-outline-variant hover:border-primary focus:border-primary"
            onChange={(e) => onSearch(e.target.value)}
            allowClear
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <div className="
          [&_.ant-table-wrapper]:!bg-surface-container-lowest
          [&_.ant-table]:!bg-transparent
          [&_.ant-table-thead>tr>th]:!bg-surface-container-low 
          [&_.ant-table-thead>tr>th]:!text-on-surface-variant 
          [&_.ant-table-thead>tr>th]:!font-bold 
          [&_.ant-table-thead>tr>th]:!uppercase 
          [&_.ant-table-thead>tr>th]:!text-[11px]
          [&_.ant-table-thead>tr>th]:!tracking-widest
          [&_.ant-table-thead>tr>th]:!py-4
          [&_.ant-table-thead>tr>th]:!px-6
          [&_.ant-table-thead>tr>th]:!border-b 
          [&_.ant-table-thead>tr>th]:!border-outline-variant
          [&_.ant-table-thead>tr>th::before]:!hidden
          [&_.ant-table-tbody>tr>td]:!bg-transparent 
          [&_.ant-table-tbody>tr:hover>td]:!bg-surface-container-low/50 
          [&_.ant-table-tbody>tr>td]:!border-b 
          [&_.ant-table-tbody>tr>td]:!border-outline-variant/50
          [&_.ant-table-tbody>tr>td]:!py-5
          [&_.ant-table-tbody>tr>td]:!px-6
          [&_.ant-table-tbody>tr:last-child>td]:!border-b-0
          [&_.ant-pagination]:!px-6 
          [&_.ant-pagination]:!py-4 
          [&_.ant-pagination]:!m-0
          [&_.ant-pagination]:!border-t
          [&_.ant-pagination]:!border-outline-variant
          [&_.ant-pagination]:!bg-surface-container-lowest
        ">
          <Table
            columns={columns}
            dataSource={filteredProducts}
            rowKey="productId"
            loading={loading}
            pagination={{
              ...pagination,
              showSizeChanger: true,
              showTotal: (total) => APP_TEXT.ADMIN_INVENTORY.TOTAL_PRODUCTS_LABEL.replace('{total}', String(total)),
              className: "px-6 py-4 border-t border-outline-variant m-0"
            }}
            onChange={(pagination) => onPageChange(pagination.current || 1, pagination.pageSize || 10)}
            scroll={{ x: 600 }}
          />
        </div>
      </div>
    </div>
  );
}
