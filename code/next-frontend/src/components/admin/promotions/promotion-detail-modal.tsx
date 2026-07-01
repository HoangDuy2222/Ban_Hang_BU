import React, { useState, useEffect } from 'react';
import { Modal, Descriptions, Badge, Table, App } from 'antd';
import { APP_TEXT } from '@/constants/text';
import { Promotion } from '@/types/promotion';
import { productService } from '@/services/product-service';
import { Product } from '@/types/product';
import dayjs from 'dayjs';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  promotion?: Promotion;
}

export default function PromotionDetailModal({ isOpen, onClose, promotion }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const { message } = App.useApp();

  useEffect(() => {
    if (isOpen && promotion?.productIds?.length) {
      fetchProducts(promotion.productIds);
    } else {
      setProducts([]);
    }
  }, [isOpen, promotion]);

  const fetchProducts = async (ids: number[]) => {
    try {
      setLoading(true);
      // In a real app we might need a specific endpoint to fetch products by IDs
      // For now, if we don't have it, we could fetch all and filter, or just use a mock approach if no API exists
      // I'll fetch the first page and filter, but ideally there should be an API `getProductsByIds`
      // I'll assume we can just fetch all products (up to 1000) and filter
      const res = await productService.getProducts({ page: 0, pageSize: 1000 });
      const filtered = res.items.filter(p => ids.includes(p.id));
      setProducts(filtered);
    } catch (error) {
      console.error(error);
      message.error(APP_TEXT.ADMIN_PROMOTION.FETCH_ERROR);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: APP_TEXT.ADMIN_PRODUCT.TABLE_NAME_SKU,
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: Product) => (
        <div>
          <div className="font-medium">{text}</div>
          <div className="text-xs text-on-surface-variant">{record.sku}</div>
        </div>
      ),
    },
    {
      title: APP_TEXT.ADMIN_PRODUCT.TABLE_PRICE,
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => price.toLocaleString() + 'đ',
    },
  ];

  if (!promotion) return null;

  return (
    <Modal
      title={APP_TEXT.ADMIN_PROMOTION.MODAL_DETAIL_TITLE}
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width="min(700px, 95vw)"
    >
      <Descriptions bordered column={2} className="mb-6 mt-4">
        {promotion.image && (
          <Descriptions.Item label={APP_TEXT.ADMIN_PROMOTION.FORM_IMAGE} span={2}>
            <div className="w-32 h-32 rounded-lg overflow-hidden border border-outline-variant">
              <img src={promotion.image} alt={promotion.name} className="w-full h-full object-cover" />
            </div>
          </Descriptions.Item>
        )}
        <Descriptions.Item label={APP_TEXT.ADMIN_PROMOTION.FORM_NAME} span={2}>
          {promotion.name}
        </Descriptions.Item>
        {promotion.description && (
          <Descriptions.Item label={APP_TEXT.ADMIN_PROMOTION.FORM_DESCRIPTION} span={2}>
            {promotion.description}
          </Descriptions.Item>
        )}
        <Descriptions.Item label={APP_TEXT.ADMIN_PROMOTION.FORM_VALUE}>
          <span className="text-error font-bold">{promotion.promotionValue}%</span>
        </Descriptions.Item>
        <Descriptions.Item label={APP_TEXT.ADMIN_PROMOTION.FORM_STATUS}>
          {promotion.status === 1 ? (
            <Badge status="processing" text={APP_TEXT.ADMIN_PROMOTION.STATUS_RUNNING} />
          ) : (
            <Badge status="default" text={APP_TEXT.ADMIN_PROMOTION.STATUS_PAUSED} />
          )}
        </Descriptions.Item>
        <Descriptions.Item label={APP_TEXT.ADMIN_PROMOTION.FORM_DATES} span={2}>
          {promotion.startDate ? dayjs(promotion.startDate).format('DD/MM/YYYY HH:mm') : 'N/A'} 
          {' - '}
          {promotion.endDate ? dayjs(promotion.endDate).format('DD/MM/YYYY HH:mm') : 'N/A'}
        </Descriptions.Item>
      </Descriptions>

      <div className="font-medium mb-3">{APP_TEXT.ADMIN_PROMOTION.FORM_PRODUCTS} ({products.length})</div>
      <Table 
        columns={columns} 
        dataSource={products} 
        rowKey="id" 
        pagination={{ pageSize: 5 }} 
        loading={loading}
        size="small"
      />
    </Modal>
  );
}


