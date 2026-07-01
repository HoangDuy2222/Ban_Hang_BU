import React from 'react';
import { Card, Col, Row, Typography, Space } from 'antd';
import { APP_TEXT } from '@/constants/text';
import { FileTextOutlined, CodeSandboxOutlined, WarningOutlined, StopOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

interface InventoryOverviewProps {
  stats: {
    totalUniqueProducts: number;
    totalStockUnits: number;
    lowStockCount: number;
    outOfStockCount: number;
  };
  loading?: boolean;
}

export default function InventoryOverview({ stats, loading = false }: InventoryOverviewProps) {
  const cards = [
    {
      title: APP_TEXT.ADMIN_INVENTORY.OVERVIEW.TOTAL_PRODUCTS,
      value: stats.totalUniqueProducts?.toLocaleString() || '0',
      desc: APP_TEXT.ADMIN_INVENTORY.OVERVIEW.TOTAL_PRODUCTS_DESC,
      icon: <FileTextOutlined className="text-3xl text-primary" />,
      valueColor: 'text-primary',
      iconBg: 'bg-primary-fixed',
      borderTop: 'border-t-primary',
    },
    {
      title: APP_TEXT.ADMIN_INVENTORY.OVERVIEW.TOTAL_UNITS,
      value: stats.totalStockUnits?.toLocaleString() || '0',
      desc: APP_TEXT.ADMIN_INVENTORY.OVERVIEW.TOTAL_UNITS_DESC,
      icon: <CodeSandboxOutlined className="text-3xl text-tertiary" />,
      valueColor: 'text-tertiary',
      iconBg: 'bg-tertiary-fixed',
      borderTop: 'border-t-tertiary',
    },
    {
      title: APP_TEXT.ADMIN_INVENTORY.OVERVIEW.LOW_STOCK,
      value: stats.lowStockCount?.toLocaleString() || '0',
      desc: APP_TEXT.ADMIN_INVENTORY.OVERVIEW.LOW_STOCK_DESC,
      icon: <WarningOutlined className="text-3xl text-secondary" />,
      valueColor: 'text-secondary',
      iconBg: 'bg-secondary-fixed',
      borderTop: 'border-t-secondary',
    },
    {
      title: APP_TEXT.ADMIN_INVENTORY.OVERVIEW.OUT_OF_STOCK,
      value: stats.outOfStockCount?.toLocaleString() || '0',
      desc: APP_TEXT.ADMIN_INVENTORY.OVERVIEW.OUT_OF_STOCK_DESC,
      icon: <StopOutlined className="text-3xl text-error" />,
      valueColor: 'text-error',
      iconBg: 'bg-error-container',
      borderTop: 'border-t-error',
    },
  ];

  return (
    <Row gutter={[16, 16]}>
      {cards.map((card, idx) => (
        <Col xs={24} sm={12} lg={6} key={idx} className="flex flex-col">
          <Card 
            loading={loading} 
            variant="borderless"
            className={`h-full rounded-2xl shadow-sm border-t-[4px] border-l border-r border-b border-outline-variant hover:-translate-y-1 hover:shadow-md transition-all duration-300 ease-in-out cursor-default ${card.borderTop}`}
            styles={{ body: { padding: '20px' } }}
          >
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1">
                <Text type="secondary" className="uppercase text-[11px] tracking-wider font-bold">
                  {card.title}
                </Text>
                <Title level={2} className={`mt-1.5 mb-1 text-3xl font-extrabold ${card.valueColor}`}>
                  {card.value}
                </Title>
                <Text type="secondary" className="text-xs font-medium">
                  {card.desc}
                </Text>
              </div>
              <div className={`p-3.5 rounded-2xl flex items-center justify-center shadow-inner ${card.iconBg}`}>
                {card.icon}
              </div>
            </div>
          </Card>
        </Col>
      ))}
    </Row>
  );
}
