import React from 'react';
import { Modal, Typography, Divider, Table, Tag, Row, Col, Space, Button, Select, App } from 'antd';
import { APP_TEXT } from '@/constants/text';
import { OrderDto } from '@/services/order-service';
import { formatVnd as formatCurrency } from '@/utils/format';
import { ASSETS } from '@/constants/assets';
import { adminOrderService } from '@/services/admin/order-service';
import { ShieldAlert } from 'lucide-react';

const { Text, Title } = Typography;

interface Props {
  open: boolean;
  onClose: () => void;
  order: OrderDto | null;
  onUpdate: () => void;
}

export default function OrderDetailModal({ open, onClose, order, onUpdate }: Props) {
  const { message, modal } = App.useApp();
  const [updating, setUpdating] = React.useState(false);
  React.useEffect(() => {
    // No need to track selectedStatus anymore
  }, [order]);

  if (!order) return null;

  const statusOptions = [
    { value: 1, label: APP_TEXT.ADMIN_ORDER.STATUS_PENDING },
    { value: 2, label: APP_TEXT.ADMIN_ORDER.STATUS_CONFIRMED },
    { value: 3, label: APP_TEXT.ADMIN_ORDER.STATUS_SHIPPING },
    { value: 4, label: APP_TEXT.ADMIN_ORDER.STATUS_COMPLETED },
  ];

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

  if (!order) return null;

  const columns = [
    {
      title: APP_TEXT.ADMIN_ORDER.DETAIL_PRODUCT_NAME,
      dataIndex: 'productName',
      key: 'productName',
      render: (text: string, record: { productImage?: string; productSku?: string }) => (
        <Space>
          <img
            src={record.productImage || ASSETS.LOGO}
            alt={text}
            className="w-10 h-10 object-cover rounded border border-outline-variant"
          />
          <div className="flex flex-col">
            <span className="font-medium text-on-surface">{text}</span>
            <span className="text-xs text-on-surface-variant">SKU: {record.productSku}</span>
          </div>
        </Space>
      ),
    },
    {
      title: APP_TEXT.ADMIN_ORDER.DETAIL_PRICE,
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      align: 'right' as const,
      render: (val: number) => formatCurrency(val),
    },
    {
      title: APP_TEXT.ADMIN_ORDER.DETAIL_QUANTITY,
      dataIndex: 'quantity',
      key: 'quantity',
      align: 'center' as const,
    },
    {
      title: APP_TEXT.ADMIN_ORDER.DETAIL_SUBTOTAL,
      dataIndex: 'lineTotal',
      key: 'lineTotal',
      align: 'right' as const,
      render: (val: number) => <span className="font-medium">{formatCurrency(val)}</span>,
    },
  ];

  const handleUpdateStatus = () => {
    const nextStatus = order.status + 1;
    const nextStatusLabel = statusOptions.find(opt => opt.value === nextStatus)?.label;

    modal.confirm({
      title: <span className="text-error">{APP_TEXT.ADMIN_ORDER.UPDATE_STATUS_TITLE}</span>,
      icon: <ShieldAlert className="text-error" />,
      content: APP_TEXT.ADMIN_ORDER.UPDATE_STATUS_CONFIRM_MSG.replace('{status}', nextStatusLabel || ''),
      okText: APP_TEXT.ADMIN_ORDER.BTN_UPDATE,
      cancelText: APP_TEXT.ADMIN_ORDER.BTN_CLOSE,
      onOk: async () => {
        setUpdating(true);
        try {
          await adminOrderService.updateStatus(order.idOrder, nextStatus);
          message.success(APP_TEXT.ADMIN_ORDER.UPDATE_STATUS_SUCCESS);
          onUpdate();
          onClose();
        } catch (error: unknown) {
          message.error((error as { response?: { data?: { message?: string } } }).response?.data?.message || APP_TEXT.ADMIN_ORDER.UPDATE_STATUS_ERROR);
        } finally {
          setUpdating(false);
        }
      }
    });
  };

  const handleCancelOrder = () => {
    modal.confirm({
      title: APP_TEXT.ADMIN_ORDER.CANCEL_CONFIRM_TITLE,
      content: APP_TEXT.ADMIN_ORDER.CANCEL_CONFIRM_CONTENT,
      okText: APP_TEXT.ADMIN_ORDER.BTN_CANCEL,
      okType: 'danger',
      cancelText: APP_TEXT.ADMIN_ORDER.BTN_CLOSE,
      onOk: async () => {
        setUpdating(true);
        try {
          await adminOrderService.cancelOrder(order.idOrder);
          message.success(APP_TEXT.ADMIN_ORDER.CANCEL_SUCCESS);
          onUpdate();
          onClose();
        } catch (error: unknown) {
          message.error((error as { response?: { data?: { message?: string } } }).response?.data?.message || APP_TEXT.ADMIN_ORDER.CANCEL_ERROR);
        } finally {
          setUpdating(false);
        }
      }
    });
  };



  return (
    <Modal
      title={<span className="text-xl">{APP_TEXT.ADMIN_ORDER.DETAIL_TITLE} - {order.orderCode}</span>}
      open={open}
      onCancel={onClose}
      width="min(800px, 95vw)"
      footer={[
        <Button key="close" onClick={onClose}>
          {APP_TEXT.ADMIN_ORDER.BTN_CLOSE}
        </Button>,
        order.status === 1 && (
          <Button key="cancel-order" danger onClick={handleCancelOrder} loading={updating}>
            {APP_TEXT.ADMIN_ORDER.BTN_CANCEL}
          </Button>
        ),
        order.status !== 5 && order.status !== 4 && (
          <Button key="update" type="primary" onClick={handleUpdateStatus} loading={updating}>
            {APP_TEXT.ADMIN_ORDER.BTN_UPDATE}
          </Button>
        )
      ]}
    >
      <div className="flex flex-col gap-6 py-4">
        {/* Customer & Status Info */}
        <Row gutter={[24, 24]}>
          <Col xs={24} sm={12}>
            <Title level={5} className="!mb-4">{APP_TEXT.ADMIN_ORDER.DETAIL_CUSTOMER_INFO}</Title>
            <div className="space-y-2 text-sm">
              <p><Text type="secondary">{APP_TEXT.ADMIN_ORDER.DETAIL_RECEIVER}</Text> <strong className="ml-2">{order.receiverName}</strong></p>
              <p><Text type="secondary">{APP_TEXT.ADMIN_ORDER.DETAIL_PHONE}</Text> <span className="ml-2">{order.receiverPhone}</span></p>
              <p><Text type="secondary">{APP_TEXT.ADMIN_ORDER.DETAIL_EMAIL}</Text> <span className="ml-2">{order.receiverEmail}</span></p>
              <p><Text type="secondary">{APP_TEXT.ADMIN_ORDER.DETAIL_ADDRESS}</Text> <span className="ml-2">{order.shippingAddress}</span></p>
              {order.note && <p><Text type="secondary">{APP_TEXT.ADMIN_ORDER.DETAIL_NOTE}</Text> <span className="ml-2 text-warning">{order.note}</span></p>}
            </div>
          </Col>
          <Col xs={24} sm={12}>
            <Title level={5} className="!mb-4">{APP_TEXT.ADMIN_ORDER.UPDATE_STATUS_TITLE}</Title>
            {order.status === 5 ? (
              <span className={`inline-flex items-center justify-center rounded-full px-3 py-1 text-xs font-medium border ${getStatusConfig(5).className}`}>{APP_TEXT.ADMIN_ORDER.STATUS_CANCELLED}</span>
            ) : order.status === 4 ? (
              <span className={`inline-flex items-center justify-center rounded-full px-3 py-1 text-xs font-medium border ${getStatusConfig(4).className}`}>{APP_TEXT.ADMIN_ORDER.STATUS_COMPLETED}</span>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-on-surface-variant text-sm">{APP_TEXT.ADMIN_ORDER.CURRENT_STATUS}</span>
                  <span className={`inline-flex items-center justify-center rounded-full px-3 py-1 text-xs font-medium border ${getStatusConfig(order.status).className}`}>
                    {getStatusConfig(order.status).text}
                  </span>
                </div>
                <Text type="secondary" className="text-xs mt-2">
                  {APP_TEXT.ADMIN_ORDER.CLICK_TO_UPDATE} <strong>{statusOptions.find(opt => opt.value === order.status + 1)?.label}</strong>
                </Text>
              </div>
            )}
          </Col>
        </Row>

        <Divider className="my-0" />

        {/* Products */}
        <div>
          <Title level={5} className="!mb-4">{APP_TEXT.ADMIN_ORDER.DETAIL_PRODUCTS}</Title>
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
              [&_.ant-table-thead>tr>th]:!py-3
              [&_.ant-table-thead>tr>th]:!px-4
              [&_.ant-table-thead>tr>th]:!border-b 
              [&_.ant-table-thead>tr>th]:!border-outline-variant
              [&_.ant-table-thead>tr>th::before]:!hidden
              [&_.ant-table-tbody>tr>td]:!bg-transparent 
              [&_.ant-table-tbody>tr:hover>td]:!bg-surface-container-low/50 
              [&_.ant-table-tbody>tr>td]:!border-b 
              [&_.ant-table-tbody>tr>td]:!border-outline-variant/50
              [&_.ant-table-tbody>tr>td]:!py-3
              [&_.ant-table-tbody>tr>td]:!px-4
              [&_.ant-table-tbody>tr:last-child>td]:!border-b-0
              border border-outline-variant rounded-lg overflow-hidden
            ">
              <Table
                dataSource={order.details}
                columns={columns}
                rowKey="idOrderDetail"
                pagination={false}
                size="small"
                scroll={{ x: 500 }}
              />
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="flex justify-end mt-2">
          <div className="w-full sm:w-64 space-y-2 text-sm">
            <div className="flex justify-between">
              <Text type="secondary">{APP_TEXT.ADMIN_ORDER.DETAIL_SUBTOTAL_LBL}</Text>
              <Text>{formatCurrency(order.subtotal)}</Text>
            </div>
            <div className="flex justify-between">
              <Text type="secondary">{APP_TEXT.ADMIN_ORDER.DETAIL_DISCOUNT}</Text>
              <Text type="success">-{formatCurrency(order.discountPrice)}</Text>
            </div>
            <Divider className="my-2" />
            <div className="flex justify-between items-center">
              <Text className="font-semibold text-base">{APP_TEXT.ADMIN_ORDER.DETAIL_TOTAL}</Text>
              <Text className="font-bold text-lg text-primary">{formatCurrency(order.totalPrice)}</Text>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
