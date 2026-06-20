import React, { useState, useEffect } from 'react';
import { Card, Col, Row, Typography, Pagination, App } from 'antd';
import { APP_TEXT } from '@/constants/text';
import { inventoryService } from '@/services/inventory-service';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

interface Transaction {
  id: number;
  productName: string;
  transactionDate: string;
  totalValue: number;
  quantity: number;
  importerName?: string;
  orderCode?: string;
}

interface RecentTransactionsProps {
  refreshTrigger?: number;
}

export default function RecentTransactions({ refreshTrigger = 0 }: RecentTransactionsProps) {
  const { message } = App.useApp();
  const [loadingImports, setLoadingImports] = useState(false);
  const [loadingExports, setLoadingExports] = useState(false);

  const [recentImports, setRecentImports] = useState<Transaction[]>([]);
  const [recentExports, setRecentExports] = useState<Transaction[]>([]);

  const [importPage, setImportPage] = useState(1);
  const [importTotal, setImportTotal] = useState(0);
  const [exportPage, setExportPage] = useState(1);
  const [exportTotal, setExportTotal] = useState(0);

  const pageSize = 5;

  useEffect(() => {
    fetchImports();
  }, [importPage, refreshTrigger]);

  useEffect(() => {
    fetchExports();
  }, [exportPage, refreshTrigger]);

  const fetchImports = async () => {
    setLoadingImports(true);
    try {
      const data = await inventoryService.getRecentImports(importPage, pageSize);
      setRecentImports(data.content as unknown as Transaction[]);
      setImportTotal(data.totalElements);
    } catch (error) {
      console.error('Error fetching recent imports:', error);
      message.error(APP_TEXT.ADMIN_INVENTORY.FETCH_ERROR);
    } finally {
      setLoadingImports(false);
    }
  };

  const fetchExports = async () => {
    setLoadingExports(true);
    try {
      const data = await inventoryService.getRecentExports(exportPage, pageSize);
      setRecentExports(data.content as unknown as Transaction[]);
      setExportTotal(data.totalElements);
    } catch (error) {
      console.error('Error fetching recent exports:', error);
      message.error(APP_TEXT.ADMIN_INVENTORY.FETCH_ERROR);
    } finally {
      setLoadingExports(false);
    }
  };

  const formatCurrency = (value: number) => {
    return value ? value.toLocaleString() + ' ' + APP_TEXT.ADMIN_INVENTORY.CURRENCY : '0 ' + APP_TEXT.ADMIN_INVENTORY.CURRENCY;
  };

  const formatDate = (dateString: string) => {
    return dayjs(dateString).format('HH:mm - DD/MM/YYYY');
  };

  return (
    <Row gutter={[16, 16]} className="mt-4">
      {/* Phiếu nhập gần */}
      <Col xs={24} lg={12}>
        <Card title={APP_TEXT.ADMIN_INVENTORY.RECENT_IMPORTS.TITLE} className="h-full rounded-2xl shadow-sm border-outline-variant hover:shadow-md transition-shadow duration-300 flex flex-col" loading={loadingImports}
          styles={{ body: { flex: 1, display: 'flex', flexDirection: 'column' } }}
        >
          <div className="flex gap-4 mb-4 pb-4 border-b border-outline-variant">
              <div className="flex-1">
                <Text type="secondary" className="text-xs">{APP_TEXT.ADMIN_INVENTORY.RECENT_IMPORTS.TOTAL_RECEIPTS}</Text>
                <div className="text-lg font-semibold text-primary">{importTotal}</div>
             </div>
             <div className="flex-1 border-l border-outline-variant pl-4">
                <Text type="secondary" className="text-xs">{APP_TEXT.ADMIN_INVENTORY.RECENT_IMPORTS.TOTAL_VALUE}</Text>
                <div className="text-lg font-semibold text-success-green">
                  {formatCurrency(recentImports.reduce((acc, curr) => acc + curr.totalValue, 0))}
                </div>
             </div>
          </div>
          
          <div className="flex flex-col flex-1">
            {recentImports.map((item, index) => (
              <div key={index} className="border-b border-outline-variant last:border-b-0 py-3.5 px-4 -mx-4 hover:bg-surface-container-low transition-colors duration-200 cursor-pointer rounded-xl group">
                <div className="flex justify-between w-full items-center">
                  <div>
                    <div className="font-bold text-on-surface group-hover:text-primary transition-colors">{item.productName}</div>
                    <div className="text-[11px] text-on-surface-variant mt-1.5 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-primary inline-block"></span>
                      {formatDate(item.transactionDate)}
                    </div>
                    <div className="text-xs text-on-surface-variant mt-1">
                      {APP_TEXT.ADMIN_INVENTORY.RECENT_IMPORTS.IMPORT_VALUE_LABEL}: <span className="font-semibold text-on-surface">{formatCurrency(item.totalValue)}</span>
                    </div>
                    <div className="text-[10px] font-bold text-outline uppercase mt-1 tracking-wider">
                      {APP_TEXT.ADMIN_INVENTORY.RECENT_IMPORTS.IMPORTER_LABEL}: {item.importerName}
                    </div>
                  </div>
                  <div className="text-right bg-success-green/10 px-3 py-2 rounded-xl border border-success-green/20">
                    <div className="font-black text-success-green text-xl">+{item.quantity}</div>
                    <div className="text-[11px] font-medium text-success-green/80 uppercase tracking-widest">{APP_TEXT.ADMIN_INVENTORY.PRODUCT_COLUMNS.UNIT_BOX}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-end">
            <Pagination
              size="small"
              current={importPage}
              pageSize={pageSize}
              total={importTotal}
              onChange={(page) => setImportPage(page)}
              showSizeChanger={false}
            />
          </div>
        </Card>
      </Col>

      {/* Phiếu xuất gần */}
      <Col xs={24} lg={12}>
        <Card title={APP_TEXT.ADMIN_INVENTORY.RECENT_EXPORTS.TITLE} className="h-full rounded-2xl shadow-sm border-outline-variant hover:shadow-md transition-shadow duration-300 flex flex-col" loading={loadingExports}
          styles={{ body: { flex: 1, display: 'flex', flexDirection: 'column' } }}
        >
          <div className="flex gap-4 mb-4 pb-4 border-b border-outline-variant">
             <div className="flex-1">
                <Text type="secondary" className="text-xs">{APP_TEXT.ADMIN_INVENTORY.RECENT_EXPORTS.TOTAL_RECEIPTS}</Text>
                <div className="text-lg font-semibold text-primary">{exportTotal}</div>
             </div>
             <div className="flex-1 border-l border-outline-variant pl-4">
                <Text type="secondary" className="text-xs">{APP_TEXT.ADMIN_INVENTORY.RECENT_EXPORTS.TOTAL_VALUE}</Text>
                <div className="text-lg font-semibold text-success-green">
                  {formatCurrency(recentExports.reduce((acc, curr) => acc + curr.totalValue, 0))}
                </div>
             </div>
          </div>

          <div className="flex flex-col flex-1">
            {recentExports.map((item, index) => (
              <div key={index} className="border-b border-outline-variant last:border-b-0 py-3.5 px-4 -mx-4 hover:bg-surface-container-low transition-colors duration-200 cursor-pointer rounded-xl group">
                <div className="flex justify-between w-full items-center">
                  <div>
                    <div className="font-bold text-on-surface group-hover:text-primary transition-colors">{item.productName}</div>
                    <div className="text-[11px] text-on-surface-variant mt-1.5 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-orange inline-block"></span>
                      {formatDate(item.transactionDate)}
                    </div>
                    <div className="text-[10px] font-bold text-outline uppercase mt-1 tracking-wider">
                      {APP_TEXT.ADMIN_INVENTORY.RECENT_EXPORTS.ORDER_CODE_LABEL}: <span className="text-primary">{item.orderCode}</span>
                    </div>
                    <div className="text-xs text-on-surface-variant mt-1">
                      {APP_TEXT.ADMIN_INVENTORY.RECENT_EXPORTS.TOTAL_PRICE_LABEL}: <span className="font-semibold text-on-surface">{formatCurrency(item.totalValue)}</span>
                    </div>
                  </div>
                  <div className="text-right bg-orange/10 px-3 py-2 rounded-xl border border-orange/20">
                    <div className="font-black text-orange text-xl">-{item.quantity}</div>
                    <div className="text-[11px] font-medium text-orange/80 uppercase tracking-widest">{APP_TEXT.ADMIN_INVENTORY.PRODUCT_COLUMNS.UNIT_BOX}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-end">
            <Pagination
              size="small"
              current={exportPage}
              pageSize={pageSize}
              total={exportTotal}
              onChange={(page) => setExportPage(page)}
              showSizeChanger={false}
            />
          </div>
        </Card>
      </Col>
    </Row>
  );
}
