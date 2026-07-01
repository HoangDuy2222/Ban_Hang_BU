'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Table, Button, Tag, Popconfirm, Tooltip, App, Rate, Card, Tabs, Row, Col, Statistic, TablePaginationConfig } from 'antd';
import { Trash2, Eye, MessageSquare, CheckCircle, Edit3, Filter } from 'lucide-react';
import { APP_TEXT } from '@/constants/text';
import { adminReviewService, ReviewDTO, ReviewStatsDTO } from '@/services/admin/review-service';
import ReviewModal from '@/components/admin/reviews/review-modal';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth-service';

export default function AdminReviewsPage() {
  const router = useRouter();
  const { message } = App.useApp();
  const [reviews, setReviews] = useState<ReviewDTO[]>([]);
  const [stats, setStats] = useState<ReviewStatsDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<ReviewDTO | null>(null);
  const [activeTab, setActiveTab] = useState('0');
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });

  const t = APP_TEXT.ADMIN_REVIEW;

  const fetchReviews = useCallback(async (page: number, size: number, status: string = '0') => {
    try {
      setLoading(true);
      const params: Record<string, string | number> = {
        page: page - 1,
        size
      };
      if (status !== '0') {
        params.status = parseInt(status);
      }

      const [data, statsData] = await Promise.all([
        adminReviewService.getReviews(params),
        adminReviewService.getReviewStats()
      ]);

      setReviews(data.content);
      setStats(statsData);
      setPagination(prev => ({
        ...prev,
        current: page,
        total: data.totalElements
      }));
    } catch (error) {
      message.error(t.FETCH_ERROR);
    } finally {
      setLoading(false);
    }
  }, [message, t.FETCH_ERROR]);

  useEffect(() => {
    const user = authService.getUser();
    if (!user || (user.role !== 'admin' && user.role !== 'staff')) {
      router.replace('/admin');
      return;
    }
    fetchReviews(pagination.current || 1, pagination.pageSize || 10, activeTab);
  }, [router, activeTab, fetchReviews]); // Removed pagination dependency to avoid infinite loops, we handle pagination in handleTableChange

  const handleTableChange = (newPagination: TablePaginationConfig) => {
    fetchReviews(newPagination.current || 1, newPagination.pageSize || 10, activeTab);
  };

  const handleDelete = async (id: number) => {
    try {
      await adminReviewService.deleteReview(id);
      message.success(t.DELETE_SUCCESS);
      fetchReviews(pagination.current || 1, pagination.pageSize || 10);
    } catch (error: unknown) {
      const err = error as Error;
      message.error(err.message || t.DELETE_ERROR);
    }
  };

  const columns = [
    {
      title: t.TABLE_PRODUCT,
      key: 'product',
      width: '25%',
      render: (_: unknown, record: ReviewDTO) => (
        <div className="flex items-center gap-3">
          {record.productImage ? (
            <img src={record.productImage} alt={record.productName} className="w-10 h-10 object-cover rounded shadow-sm border border-outline-variant" />
          ) : (
            <div className="w-10 h-10 bg-surface-variant rounded flex items-center justify-center border border-outline-variant text-xs text-on-surface-variant">
              No Img
            </div>
          )}
          <div>
            <div className="font-bold text-on-surface line-clamp-1">{record.productName}</div>
            <div className="text-xs text-on-surface-variant">SKU: {record.productSku}</div>
          </div>
        </div>
      ),
    },
    {
      title: t.TABLE_USER,
      dataIndex: 'authorName',
      key: 'authorName',
      width: '15%',
      render: (text: string) => <span className="font-medium text-on-surface">{text}</span>
    },
    {
      title: t.TABLE_STAR,
      key: 'star',
      width: '15%',
      render: (_: unknown, record: ReviewDTO) => (
        <div>
          <Rate disabled defaultValue={record.star} className="text-xs" />
          <div className="text-xs text-on-surface-variant mt-1 line-clamp-1">
            {record.comment}
          </div>
        </div>
      )
    },
    {
      title: t.TABLE_STATUS,
      dataIndex: 'status',
      key: 'status',
      width: '15%',
      render: (status: number) => {
        switch (status) {
          case 1:
            return <Tag color="magenta" className="rounded-full px-3">{t.STATUS_UNRESPONDED}</Tag>;
          case 2:
            return <Tag color="green" className="rounded-full px-3">{t.STATUS_RESPONDED}</Tag>;
          case 3:
            return <Tag color="cyan" className="rounded-full px-3">{t.STATUS_EDITED}</Tag>;
          default:
            return null;
        }
      }
    },
    {
      title: t.TABLE_DATE,
      dataIndex: 'createdDate',
      key: 'createdDate',
      width: '15%',
      render: (date: string) => (
        <span className="text-sm text-on-surface-variant">
          {new Date(date).toLocaleString('vi-VN')}
        </span>
      )
    },
    {
      title: t.TABLE_ACTIONS,
      key: 'actions',
      width: '15%',
      render: (_: unknown, record: ReviewDTO) => (
        <div className="flex items-center gap-2">
          <Tooltip title={t.BTN_DETAIL}>
            <Button
              icon={<Eye className="w-4 h-4" />}
              onClick={() => {
                setSelectedReview(record);
                setIsModalOpen(true);
              }}
              className="flex items-center justify-center rounded-lg shadow-sm border-outline-variant hover:text-primary hover:border-primary"
            />
          </Tooltip>

          <Popconfirm
            title={t.DELETE_CONFIRM_TITLE}
            description={t.DELETE_CONFIRM_CONTENT}
            onConfirm={() => handleDelete(record.idReview)}
            okText={t.BTN_DELETE}
            cancelText={APP_TEXT.ADMIN_PRODUCT.BTN_CANCEL}
            okButtonProps={{ danger: true }}
          >
            <Tooltip title={t.BTN_DELETE}>
              <Button
                danger
                icon={<Trash2 className="w-4 h-4" />}
                className="flex items-center justify-center rounded-lg shadow-sm border-outline-variant hover:bg-error-container hover:border-error"
              />
            </Tooltip>
          </Popconfirm>
        </div>
      )
    }
  ];

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-[1600px] mx-auto w-full">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-outline-variant">
        <div>
          <h1 className="text-2xl font-extrabold text-on-surface tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary-container">
            {t.PAGE_TITLE}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1 font-medium">
            {t.PAGE_SUBTITLE}
          </p>
        </div>
      </div>

      {/* Statistics Section */}
      {stats && (
        <Row gutter={[16, 16]}>
          <Col xs={12} sm={12} md={6} className="flex flex-col">
            <Card variant="borderless" className="h-full shadow-sm border border-outline-variant">
              <Statistic
                title={t.TOTAL_REVIEWS}
                value={stats.totalReviews}
                prefix={<Filter className="w-5 h-5 text-primary opacity-70" />}
                styles={{ content: { color: '#1f2937', fontWeight: 600 } }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={12} md={6} className="flex flex-col">
            <Card variant="borderless" className="h-full shadow-sm border border-outline-variant">
              <Statistic
                title={t.STATUS_UNRESPONDED}
                value={stats.unresponded}
                prefix={<MessageSquare className="w-5 h-5 text-warning opacity-70" />}
                styles={{ content: { color: '#d97706', fontWeight: 600 } }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={12} md={6} className="flex flex-col">
            <Card variant="borderless" className="h-full shadow-sm border border-outline-variant">
              <Statistic
                title={t.STATUS_RESPONDED}
                value={stats.responded}
                prefix={<CheckCircle className="w-5 h-5 text-success opacity-70" />}
                styles={{ content: { color: '#16a34a', fontWeight: 600 } }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={12} md={6} className="flex flex-col">
            <Card variant="borderless" className="h-full shadow-sm border border-outline-variant">
              <Statistic
                title={t.STATUS_EDITED}
                value={stats.modified}
                prefix={<Edit3 className="w-5 h-5 text-blue-500 opacity-70" />}
                styles={{ content: { color: '#3b82f6', fontWeight: 600 } }}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* Main Content */}
      <div className="bg-white rounded-2xl shadow-sm border border-outline-variant overflow-hidden flex flex-col">
        <div className="overflow-x-auto scrollbar-hide">
          <Tabs
            activeKey={activeTab}
            onChange={(key) => {
              setActiveTab(key);
              setPagination(prev => ({ ...prev, current: 1 }));
            }}
            className="px-6 pt-2 custom-admin-tabs"
            tabBarStyle={{ marginBottom: 0, borderBottom: '1px solid #e5e7eb', minWidth: 'max-content' }}
            items={[
              {
                key: '0',
                label: (
                  <div className="flex items-center gap-2 px-2 py-1 transition-all">
                    <span className="font-semibold text-[15px]">{t.TAB_ALL}</span>
                    {stats ? <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${activeTab === '0' ? 'bg-primary text-white' : 'bg-surface-variant text-on-surface-variant'}`}>{stats.totalReviews ?? 0}</span> : null}
                  </div>
                )
              },
              {
                key: '1',
                label: (
                  <div className="flex items-center gap-2 px-2 py-1 transition-all">
                    <span className="font-semibold text-[15px]">{t.STATUS_UNRESPONDED}</span>
                    {stats ? <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${activeTab === '1' ? 'bg-amber-500 text-white' : 'bg-amber-100 text-amber-600'}`}>{stats.unresponded ?? 0}</span> : null}
                  </div>
                )
              },
              {
                key: '2',
                label: (
                  <div className="flex items-center gap-2 px-2 py-1 transition-all">
                    <span className="font-semibold text-[15px]">{t.STATUS_RESPONDED}</span>
                    {stats ? <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${activeTab === '2' ? 'bg-green-500 text-white' : 'bg-green-100 text-green-600'}`}>{stats.responded ?? 0}</span> : null}
                  </div>
                )
              },
              {
                key: '3',
                label: (
                  <div className="flex items-center gap-2 px-2 py-1 transition-all">
                    <span className="font-semibold text-[15px]">{t.STATUS_EDITED}</span>
                    {stats ? <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${activeTab === '3' ? 'bg-blue-500 text-white' : 'bg-blue-100 text-blue-600'}`}>{stats.modified ?? 0}</span> : null}
                  </div>
                )
              },
            ]}
          />
        </div>
        <div className="flex-1 overflow-auto bg-surface-container-lowest p-2">
          <Table
            columns={columns}
            dataSource={reviews}
            rowKey="idReview"
            loading={loading}
            pagination={{
              ...pagination,
              showSizeChanger: true,
              showTotal: (total, range) => t.SHOWING_PAGINATION.replace('{start}', String(range[0])).replace('{end}', String(range[1])).replace('{total}', String(total)),
              className: "px-4"
            }}
            onChange={handleTableChange}
            className="custom-table"
            locale={{ emptyText: t.NO_REVIEWS }}
            scroll={{ x: 900 }}
          />
        </div>
      </div>

      <ReviewModal
        open={isModalOpen}
        review={selectedReview}
        onCancel={() => {
          setIsModalOpen(false);
          setSelectedReview(null);
        }}
        onSuccess={() => {
          setIsModalOpen(false);
          setSelectedReview(null);
          fetchReviews(pagination.current, pagination.pageSize);
        }}
      />
    </div>
  );
}
