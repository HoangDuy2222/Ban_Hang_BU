import React from 'react';
import { Row, Col, Skeleton } from 'antd';
import { FileTextOutlined, ClockCircleOutlined, DollarOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { APP_TEXT } from '@/constants/text';
import { AdminOrderOverviewDTO } from '@/services/admin/order.service';
import { formatVnd } from '@/utils/format';

interface Props {
  data: AdminOrderOverviewDTO | null;
  loading: boolean;
}

export default function OrderOverview({ data, loading }: Props) {
  return (
    <Row gutter={[24, 24]}>
      <Col xs={24} sm={12} md={6}>
        <div className="bg-surface-container-lowest shadow-sm border border-outline-variant rounded-2xl p-6 flex flex-col h-full hover:border-primary/40 transition-colors">
          <div className="flex items-start justify-between mb-2">
            <span className="text-on-surface-variant font-medium text-sm">{APP_TEXT.ADMIN_ORDER.TOTAL_ORDERS}</span>
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <FileTextOutlined className="text-lg" />
            </div>
          </div>
          <div className="text-3xl font-bold text-on-surface mt-auto">
            {loading ? <Skeleton.Input active size="small" className="!w-20" /> : (data?.totalOrders || 0).toLocaleString()}
          </div>
        </div>
      </Col>
      <Col xs={24} sm={12} md={6}>
        <div className="bg-surface-container-lowest shadow-sm border border-outline-variant rounded-2xl p-6 flex flex-col h-full hover:border-orange/40 transition-colors">
          <div className="flex items-start justify-between mb-2">
            <span className="text-on-surface-variant font-medium text-sm">{APP_TEXT.ADMIN_ORDER.PROCESSING_ORDERS}</span>
            <div className="w-10 h-10 rounded-xl bg-orange/10 flex items-center justify-center text-orange shrink-0">
              <ClockCircleOutlined className="text-lg" />
            </div>
          </div>
          <div className="text-3xl font-bold text-on-surface mt-auto">
            {loading ? <Skeleton.Input active size="small" className="!w-20" /> : (data?.processingOrders || 0).toLocaleString()}
          </div>
          <div className="text-xs text-orange font-medium mt-2">{APP_TEXT.ADMIN_ORDER.PROCESSING_DESC}</div>
        </div>
      </Col>
      <Col xs={24} sm={12} md={6}>
        <div className="bg-surface-container-lowest shadow-sm border border-outline-variant rounded-2xl p-6 flex flex-col h-full hover:border-success-green/40 transition-colors">
          <div className="flex items-start justify-between mb-2">
            <span className="text-on-surface-variant font-medium text-sm">{APP_TEXT.ADMIN_ORDER.TOTAL_REVENUE}</span>
            <div className="w-10 h-10 rounded-xl bg-success-green/10 flex items-center justify-center text-success-green shrink-0">
              <DollarOutlined className="text-lg" />
            </div>
          </div>
          <div className="text-3xl font-bold text-on-surface mt-auto">
            {loading ? <Skeleton.Input active size="small" className="!w-32" /> : formatVnd(data?.totalRevenue || 0)}
          </div>
        </div>
      </Col>
      <Col xs={24} sm={12} md={6}>
        <div className="bg-surface-container-lowest shadow-sm border border-outline-variant rounded-2xl p-6 flex flex-col h-full hover:border-success-green/40 transition-colors">
          <div className="flex items-start justify-between mb-2">
            <span className="text-on-surface-variant font-medium text-sm">{APP_TEXT.ADMIN_ORDER.TOTAL_PRODUCTS_SOLD}</span>
            <div className="w-10 h-10 rounded-xl bg-success-green/10 flex items-center justify-center text-success-green shrink-0">
              <ShoppingCartOutlined className="text-lg" />
            </div>
          </div>
          <div className="text-3xl font-bold text-on-surface mt-auto">
            {loading ? <Skeleton.Input active size="small" className="!w-20" /> : (data?.totalProductsSold || 0).toLocaleString()}
          </div>
          <div className="text-xs text-success-green font-medium mt-2">{APP_TEXT.ADMIN_ORDER.PRODUCTS_DELIVERED}</div>
        </div>
      </Col>
    </Row>
  );
}
