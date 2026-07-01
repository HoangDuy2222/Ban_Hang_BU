import React from 'react';
import { Table, Tag, Button, Dropdown } from 'antd';
import type { MenuProps } from 'antd';
import { MoreOutlined, EyeOutlined } from '@ant-design/icons';
import { APP_TEXT } from '@/constants/text';
import { OrderDto } from '@/services/order-service';
import { formatVnd as formatCurrency } from '@/utils/format';
import dayjs from 'dayjs';

interface Props {
  orders: OrderDto[];
  loading: boolean;
  onViewDetail: (order: OrderDto) => void;
}

export default function OrderTable({ orders, loading, onViewDetail }: Props) {
  const getStatusConfig = (status: number) => {
    switch (status) {
      case 1: return { className: 'bg-orange/10 text-orange border-orange/20', text: APP_TEXT.ADMIN_ORDER.STATUS_PENDING };
      case 2: return { className: 'bg-primary/10 text-primary border-primary/20', text: APP_TEXT.ADMIN_ORDER.STATUS_CONFIRMED };
      case 3: return { className: 'bg-hero-via/10 text-hero-via border-hero-via/20', text: APP_TEXT.ADMIN_ORDER.STATUS_SHIPPING };
      case 4: return { className: 'bg-success-green/10 text-success-green border-success-green/20', text: APP_TEXT.ADMIN_ORDER.STATUS_COMPLETED };
      case 5: return { className: 'bg-error/10 text-error border-error/20', text: APP_TEXT.ADMIN_ORDER.STATUS_CANCELLED };
      default: return { className: 'bg-surface-variant text-on-surface-variant border-outline-variant', text: 'Unknown' };
    }
  };

  const columns = [
    {
      title: APP_TEXT.ADMIN_ORDER.TABLE_ORDER_CODE,
      dataIndex: 'orderCode',
      key: 'orderCode',
      render: (text: string) => <span className="font-semibold text-primary">{text}</span>,
    },
    {
      title: APP_TEXT.ADMIN_ORDER.TABLE_CUSTOMER,
      key: 'customer',
      render: (_: unknown, record: OrderDto) => (
        <div className="flex flex-col">
          <span className="font-medium text-on-surface">{record.receiverName}</span>
          <span className="text-xs text-on-surface-variant bg-surface-container w-max px-2 py-0.5 rounded mt-1">
            {record.receiverPhone}
          </span>
        </div>
      ),
    },
    {
      title: APP_TEXT.ADMIN_ORDER.TABLE_DATE,
      dataIndex: 'createDate',
      key: 'createDate',
      render: (date: string) => (
        <span className="text-on-surface-variant">
          {dayjs(date).format('DD/MM/YYYY HH:mm')}
        </span>
      ),
    },
    {
      title: APP_TEXT.ADMIN_ORDER.TABLE_TOTAL,
      dataIndex: 'totalPrice',
      key: 'totalPrice',
      align: 'right' as const,
      render: (val: number) => <span className="font-semibold text-on-surface">{formatCurrency(val)}</span>,
    },
    {
      title: APP_TEXT.ADMIN_ORDER.TABLE_STATUS,
      dataIndex: 'status',
      key: 'status',
      render: (status: number) => {
        const config = getStatusConfig(status);
        return <span className={`inline-flex items-center justify-center rounded-full px-3 py-1 text-xs font-medium border ${config.className}`}>{config.text}</span>;
      },
    },
    {
      title: APP_TEXT.ADMIN_ORDER.TABLE_ACTIONS,
      key: 'actions',
      align: 'center' as const,
      render: (_: unknown, record: OrderDto) => (
        <Button 
          type="text" 
          icon={<EyeOutlined />} 
          className="text-on-surface-variant hover:text-primary" 
          onClick={() => onViewDetail(record)}
        />
      ),
    },
  ];

  return (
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
      ">
        <Table
          columns={columns}
          dataSource={orders}
          rowKey="idOrder"
          loading={loading}
          pagination={false}
          scroll={{ x: 700 }}
        />
      </div>
    </div>
  );
}
