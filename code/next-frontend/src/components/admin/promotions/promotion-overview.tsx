import React, { useState, useEffect } from 'react';
import { Row, Col, Skeleton, Input, Select, Table, Badge, Button, App, Space, Tooltip } from 'antd';
import { CheckCircleOutlined, CalendarOutlined, BarChartOutlined, SearchOutlined, EyeOutlined, EditOutlined, PauseCircleOutlined, DeleteOutlined, PlayCircleOutlined } from '@ant-design/icons';
import { APP_TEXT } from '@/constants/text';
import { promotionService } from '@/services/admin/promotion-service';
import { Promotion, PromotionStats } from '@/types/promotion';
import PromotionFormModal from './promotion-form-modal';
import PromotionDetailModal from './promotion-detail-modal';
import dayjs from 'dayjs';

export default function PromotionOverview() {
  const [stats, setStats] = useState<PromotionStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);

  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<number | undefined>(undefined);
  const [timeStatus, setTimeStatus] = useState<string | undefined>(undefined);

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | undefined>(undefined);

  const { message, modal } = App.useApp();

  const fetchStats = async () => {
    try {
      const data = await promotionService.getPromotionStats();
      setStats(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchPromotions = async () => {
    try {
      setLoading(true);
      const res = await promotionService.getPromotions(page, size, keyword, status, timeStatus);
      setPromotions(res.items);
      setTotal(res.totalItems);
    } catch (error) {
      message.error(APP_TEXT.ADMIN_PROMOTION.FETCH_ERROR);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    fetchPromotions();
  }, [page, size, keyword, status, timeStatus]);

  const handleDelete = (id: number) => {
    modal.confirm({
      title: APP_TEXT.ADMIN_PROMOTION.DELETE_CONFIRM_TITLE,
      content: APP_TEXT.ADMIN_PROMOTION.DELETE_CONFIRM_MSG,
      okText: APP_TEXT.ADMIN_PROMOTION.BTN_SAVE,
      okType: 'danger',
      cancelText: APP_TEXT.ADMIN_PROMOTION.BTN_CANCEL,
      onOk: async () => {
        try {
          await promotionService.deletePromotion(id);
          message.success(APP_TEXT.ADMIN_PROMOTION.DELETE_SUCCESS);
          fetchPromotions();
          fetchStats();
        } catch (error) {
          console.error(error);
        }
      }
    });
  };

  const handleToggleStatus = async (promo: Promotion) => {
    try {
      const newStatus = promo.status === 1 ? 0 : 1;
      await promotionService.updatePromotionStatus(promo.idPromotion, newStatus);
      message.success(newStatus === 1 ? APP_TEXT.ADMIN_PROMOTION.RESUME_SUCCESS : APP_TEXT.ADMIN_PROMOTION.PAUSE_SUCCESS);
      fetchPromotions();
      fetchStats();
    } catch (error) {
      console.error(error);
    }
  };

  const columns = [
    {
      title: APP_TEXT.ADMIN_PROMOTION.TABLE_NAME,
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Promotion) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary overflow-hidden shrink-0">
            {record.image ? (
              <img src={record.image} alt={text} className="w-full h-full object-cover" />
            ) : (
              <TagIcon />
            )}
          </div>
          <div>
            <div className="font-medium text-on-surface">{text}</div>
            {record.description && <div className="text-xs text-on-surface-variant max-w-[200px] truncate">{record.description}</div>}
          </div>
        </div>
      ),
    },
    {
      title: APP_TEXT.ADMIN_PROMOTION.TABLE_TYPE,
      key: 'type',
      render: (_: unknown, record: Promotion) => (
        <span className="font-medium">{APP_TEXT.ADMIN_PROMOTION.TYPE_DISCOUNT.replace('{value}', record.promotionValue.toString())}</span>
      ),
    },
    {
      title: APP_TEXT.ADMIN_PROMOTION.TABLE_STATUS,
      key: 'status',
      render: (_: unknown, record: Promotion) => {
        if (record.status === 0) {
          return <Badge status="default" text={APP_TEXT.ADMIN_PROMOTION.STATUS_PAUSED} />;
        }
        const now = dayjs();
        const start = record.startDate ? dayjs(record.startDate) : null;
        const end = record.endDate ? dayjs(record.endDate) : null;

        if (start && start.isAfter(now)) {
          return <Badge status="processing" text={APP_TEXT.ADMIN_PROMOTION.STATUS_SCHEDULED} />;
        }
        if (end && end.isBefore(now)) {
          return <Badge status="error" text={APP_TEXT.ADMIN_PROMOTION.STATUS_EXPIRED} />;
        }
        return <Badge status="success" text={APP_TEXT.ADMIN_PROMOTION.STATUS_RUNNING} />;
      },
    },
    {
      title: APP_TEXT.ADMIN_PROMOTION.TABLE_TIME,
      key: 'time',
      render: (_: unknown, record: Promotion) => {
        const start = record.startDate ? dayjs(record.startDate).format('DD MMM') : '...';
        const end = record.endDate ? dayjs(record.endDate).format('DD MMM') : '...';
        return <span className="text-sm">{start} - {end}</span>;
      },
    },
    {
      title: APP_TEXT.ADMIN_PROMOTION.TABLE_ACTIONS,
      key: 'actions',
      render: (_: unknown, record: Promotion) => (
        <Space size="middle">
          <Tooltip title={APP_TEXT.ADMIN_ORDER.VIEW_DETAIL}>
            <Button type="text" icon={<EyeOutlined />} onClick={() => { setSelectedPromotion(record); setIsDetailModalOpen(true); }} />
          </Tooltip>
          <Tooltip title={APP_TEXT.ADMIN_PRODUCT.BTN_EDIT}>
            <Button type="text" icon={<EditOutlined />} onClick={() => { setSelectedPromotion(record); setIsFormModalOpen(true); }} />
          </Tooltip>
          <Tooltip title={record.status === 1 ? APP_TEXT.ADMIN_PROMOTION.STATUS_PAUSED : APP_TEXT.ADMIN_PROMOTION.STATUS_RUNNING}>
            <Button type="text" icon={record.status === 1 ? <PauseCircleOutlined /> : <PlayCircleOutlined />} onClick={() => handleToggleStatus(record)} />
          </Tooltip>
          <Tooltip title={APP_TEXT.ADMIN_PRODUCT.BTN_DELETE}>
            <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.idPromotion)} />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <Row gutter={[24, 24]}>
        <Col xs={24} sm={12} lg={6}>
          <div className="group bg-surface shadow-sm hover:shadow-md transition-all duration-300 border border-outline-variant rounded-2xl p-6 flex items-center gap-5 h-full">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0 group-hover:scale-110 transition-transform">
              <CheckCircleOutlined className="text-2xl" />
            </div>
            <div className="flex flex-col">
              <span className="text-on-surface-variant font-medium text-sm mb-1">{APP_TEXT.ADMIN_PROMOTION.TOTAL_RUNNING}</span>
              <div className="text-4xl font-extrabold text-on-surface">
                {loadingStats ? <Skeleton.Input active size="small" className="!w-16" /> : stats?.running || 0}
              </div>
            </div>
          </div>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <div className="group bg-surface shadow-sm hover:shadow-md transition-all duration-300 border border-outline-variant rounded-2xl p-6 flex items-center gap-5 h-full">
            <div className="w-14 h-14 rounded-2xl bg-success-green/10 flex items-center justify-center text-success-green shrink-0 group-hover:scale-110 transition-transform">
              <CalendarOutlined className="text-2xl" />
            </div>
            <div className="flex flex-col">
              <span className="text-on-surface-variant font-medium text-sm mb-1">{APP_TEXT.ADMIN_PROMOTION.TOTAL_UPCOMING}</span>
              <div className="text-4xl font-extrabold text-on-surface">
                {loadingStats ? <Skeleton.Input active size="small" className="!w-16" /> : stats?.upcoming || 0}
              </div>
            </div>
          </div>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <div className="group bg-surface shadow-sm hover:shadow-md transition-all duration-300 border border-outline-variant rounded-2xl p-6 flex items-center gap-5 h-full">
            <div className="w-14 h-14 rounded-2xl bg-secondary/10 flex items-center justify-center text-secondary shrink-0 group-hover:scale-110 transition-transform">
              <BarChartOutlined className="text-2xl" />
            </div>
            <div className="flex flex-col">
              <span className="text-on-surface-variant font-medium text-sm mb-1">{APP_TEXT.ADMIN_PROMOTION.TOTAL_USED}</span>
              <div className="text-4xl font-extrabold text-on-surface">
                {loadingStats ? <Skeleton.Input active size="small" className="!w-16" /> : ((stats?.totalUsed || 0) > 1000 ? ((stats?.totalUsed || 0) / 1000).toFixed(1) + 'k' : stats?.totalUsed || 0)}
              </div>
            </div>
          </div>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <div className="group bg-surface shadow-sm hover:shadow-md transition-all duration-300 border border-outline-variant rounded-2xl p-6 flex items-center gap-5 h-full">
            <div className="w-14 h-14 rounded-2xl bg-[var(--orange)]/10 flex items-center justify-center text-[var(--orange)] shrink-0 group-hover:scale-110 transition-transform">
              <TagIcon />
            </div>
            <div className="flex flex-col">
              <span className="text-on-surface-variant font-medium text-sm mb-1">{APP_TEXT.ADMIN_PROMOTION.TOTAL_PRODUCTS_PROMO}</span>
              <div className="text-4xl font-extrabold text-on-surface">
                {loadingStats ? <Skeleton.Input active size="small" className="!w-16" /> : stats?.productsWithPromotion || 0}
              </div>
            </div>
          </div>
        </Col>
      </Row>

      {/* Main Content */}
      <div className="bg-surface border border-outline-variant rounded-2xl overflow-hidden shadow-sm">
        {/* Filters */}
        <div className="p-4 border-b border-outline-variant flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between bg-surface-container-lowest">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide whitespace-nowrap pb-1">
            <Button type={timeStatus === undefined ? 'primary' : 'default'} onClick={() => setTimeStatus(undefined)} shape="round" className="shrink-0">{APP_TEXT.ADMIN_PROMOTION.TAB_ALL}</Button>
            <Button type={timeStatus === 'running' ? 'primary' : 'default'} onClick={() => setTimeStatus('running')} shape="round" className="shrink-0">{APP_TEXT.ADMIN_PROMOTION.TAB_RUNNING}</Button>
            <Button type={timeStatus === 'scheduled' ? 'primary' : 'default'} onClick={() => setTimeStatus('scheduled')} shape="round" className="shrink-0">{APP_TEXT.ADMIN_PROMOTION.TAB_SCHEDULED}</Button>
            <Button type={timeStatus === 'expired' ? 'primary' : 'default'} onClick={() => setTimeStatus('expired')} shape="round" className="shrink-0">{APP_TEXT.ADMIN_PROMOTION.TAB_EXPIRED}</Button>
          </div>
          <Button type="primary" onClick={() => { setSelectedPromotion(undefined); setIsFormModalOpen(true); }} className="shrink-0 w-full sm:w-auto">
            {APP_TEXT.ADMIN_PROMOTION.CREATE_BTN}
          </Button>
        </div>

        <div className="p-4 flex flex-wrap gap-4 bg-surface-container-lowest/50">
          <Input
            placeholder={APP_TEXT.ADMIN_PROMOTION.SEARCH_PLACEHOLDER}
            prefix={<SearchOutlined className="text-on-surface-variant" />}
            className="rounded-lg"
            style={{ width: '100%', maxWidth: 400 }}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onPressEnter={() => fetchPromotions()}
          />
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <Table
            columns={columns}
            dataSource={promotions}
            rowKey="idPromotion"
            loading={loading}
            pagination={{
              current: page + 1,
              pageSize: size,
              total: total,
              onChange: (p, s) => { setPage(p - 1); setSize(s); },
              showSizeChanger: true,
              showTotal: (total, range) => APP_TEXT.ADMIN_PROMOTION.SHOWING_PAGINATION.replace('{start}', range[0].toString()).replace('{end}', range[1].toString()).replace('{total}', total.toString())
            }}
            scroll={{ x: 800 }}
          />
        </div>
      </div>

      <PromotionFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        promotion={selectedPromotion}
        onSuccess={() => { fetchPromotions(); fetchStats(); }}
      />

      <PromotionDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        promotion={selectedPromotion}
      />
    </div>
  );
}

function TagIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
    </svg>
  );
}
