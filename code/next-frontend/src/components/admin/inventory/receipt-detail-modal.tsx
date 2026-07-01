import React, { useState, useEffect } from 'react';
import { Modal, Table, Typography, Spin, Descriptions, App } from 'antd';
import { inventoryService } from '@/services/inventory-service';
import { formatVnd } from '@/utils/format';
import dayjs from 'dayjs';
import { APP_TEXT } from '@/constants/text';

const { Title, Text } = Typography;

interface ReceiptDetailItem {
  productName: string;
  sku: string;
  quantity: number;
  price: number;
  totalValue: number;
}

interface ReceiptDetails {
  idReceipt: number;
  createDate: string;
  importerName: string;
  note: string;
  totalValue: number;
  items: ReceiptDetailItem[];
}

interface ReceiptDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  receiptId: number | null;
}

export default function ReceiptDetailModal({ isOpen, onClose, receiptId }: ReceiptDetailModalProps) {
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState<ReceiptDetails | null>(null);
  const TEXT = APP_TEXT.ADMIN_INVENTORY.RECEIPT_DETAIL_MODAL;

  useEffect(() => {
    if (isOpen && receiptId) {
      fetchDetails();
    } else {
      setDetails(null);
    }
  }, [isOpen, receiptId]);

  const fetchDetails = async () => {
    setLoading(true);
    try {
      const data = await inventoryService.getReceiptDetails(receiptId!);
      if (data && data.items) {
        data.items = data.items.map((item: ReceiptDetailItem, idx: number) => ({
          ...item,
          key: `${item.sku || 'sku'}-${idx}`
        }));
      }
      setDetails(data);
    } catch (error) {
      console.error('Error fetching receipt details:', error);
      message.error(TEXT.ERR_FETCH_DETAILS);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const formatReceiptCode = (id: number, isExport: boolean) => {
    const prefix = isExport ? 'ADJ' : 'PNK';
    return `${prefix}-${String(id).padStart(5, '0')}`;
  };

  const columns = [
    {
      title: TEXT.COL_PRODUCT,
      dataIndex: 'productName',
      key: 'productName',
      ellipsis: true,
      render: (text: string, record: ReceiptDetailItem) => (
        <div>
          <div className="font-bold text-on-surface text-sm">{text}</div>
          <div className="text-[10px] text-outline mt-0.5 uppercase tracking-wider">SKU: {record.sku || 'N/A'}</div>
        </div>
      )
    },
    {
      title: TEXT.COL_QTY,
      dataIndex: 'quantity',
      key: 'quantity',
      align: 'right' as const,
      width: 100,
      render: (val: number) => <span className="font-semibold">{val.toLocaleString()}</span>
    },
    {
      title: details && details.totalValue < 0 ? TEXT.COL_PRICE_EXPORT : TEXT.COL_PRICE_IMPORT,
      dataIndex: 'price',
      key: 'price',
      align: 'right' as const,
      width: 140,
      render: (val: number) => <span className="font-medium">{formatVnd(val)}</span>
    },
    {
      title: TEXT.COL_LINE_TOTAL,
      dataIndex: 'totalValue',
      key: 'totalValue',
      align: 'right' as const,
      width: 130,
      render: (val: number) => <span className={`font-bold ${val < 0 ? 'text-error' : 'text-success-green'}`}>{formatVnd(val)}</span>
    },
    {
      title: TEXT.COL_NOTE,
      dataIndex: 'note',
      key: 'note',
      width: 180,
      ellipsis: true,
      render: (val: string) => <span className="text-on-surface-variant text-xs">{val || '—'}</span>
    }
  ];

  return (
    <Modal
      title={<div className="text-xl font-black">{TEXT.LABEL_DETAIL} {details && details.totalValue < 0 ? TEXT.TITLE_EXPORT : TEXT.TITLE_IMPORT} {details && receiptId ? formatReceiptCode(receiptId, details.totalValue < 0) : `#${receiptId}`}</div>}
      open={isOpen}
      onCancel={onClose}
      width="min(1000px, 95vw)"
      footer={null}
    >
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <Spin size="large" />
        </div>
      ) : details ? (
        <div className="space-y-6 pt-4">
          <Descriptions 
            bordered 
            column={{ xs: 1, sm: 2 }} 
            size="small"
            className="
              bg-surface-container-lowest 
              rounded-xl 
              overflow-hidden 
              border 
              border-outline-variant
              [&_.ant-descriptions-item-label]:!bg-surface-container-low/50
              [&_.ant-descriptions-item-label]:!text-on-surface-variant
              [&_.ant-descriptions-item-label]:!font-semibold
              [&_.ant-descriptions-item-content]:!text-on-surface
            "
          >
            <Descriptions.Item label={TEXT.LABEL_RECEIPT_CODE}>{formatReceiptCode(details.idReceipt, details.totalValue < 0)}</Descriptions.Item>
            <Descriptions.Item label={TEXT.LABEL_TIME}>{dayjs(details.createDate).format('HH:mm - DD/MM/YYYY')}</Descriptions.Item>
            <Descriptions.Item label={TEXT.LABEL_IMPORTER}>{details.importerName}</Descriptions.Item>
            <Descriptions.Item label={TEXT.LABEL_TOTAL_VALUE}>
              <span className={`font-bold ${details.totalValue < 0 ? 'text-error' : 'text-success-green'}`}>{formatVnd(details.totalValue)}</span>
            </Descriptions.Item>
          </Descriptions>

          <div className="space-y-2">
            <div className="font-bold text-sm text-on-surface-variant uppercase tracking-wider">{TEXT.LABEL_ITEMS_LIST}</div>
            <Table
              dataSource={details.items}
              columns={columns}
              rowKey="key"
              pagination={false}
              size="small"
              bordered
              scroll={{ y: 260 }}
              className="
                [&_.ant-table-wrapper]:!bg-surface-container-lowest
                [&_.ant-table]:!bg-transparent
                [&_.ant-table-thead>tr>th]:!bg-surface-container-low 
                [&_.ant-table-thead>tr>th]:!text-on-surface-variant 
                [&_.ant-table-thead>tr>th]:!font-bold 
                [&_.ant-table-thead>tr>th]:!text-[11px]
                [&_.ant-table-thead>tr>th]:!tracking-widest
                [&_.ant-table-thead>tr>th]:!py-3
                [&_.ant-table-thead>tr>th]:!border-b 
                [&_.ant-table-thead>tr>th]:!border-outline-variant
                [&_.ant-table-thead>tr>th::before]:!hidden
                [&_.ant-table-tbody>tr>td]:!bg-transparent 
                [&_.ant-table-tbody>tr:hover>td]:!bg-surface-container-low/30 
                [&_.ant-table-tbody>tr>td]:!border-b 
                [&_.ant-table-tbody>tr>td]:!border-outline-variant/30
                [&_.ant-table-tbody>tr>td]:!py-3
                [&_.ant-table-tbody>tr:last-child>td]:!border-b-0
              "
            />
          </div>
        </div>
      ) : (
        <div className="text-center py-8 text-on-surface-variant">{TEXT.MSG_NO_DATA}</div>
      )}
    </Modal>
  );
}
