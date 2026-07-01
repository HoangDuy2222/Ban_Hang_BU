'use client';

import React, { useEffect, useState } from 'react';
import { Breadcrumb, Typography, App, Button } from 'antd';
import { HomeOutlined, DownloadOutlined } from '@ant-design/icons';
import { APP_TEXT } from '@/constants/text';
import InventoryOverview from '@/components/admin/inventory/inventory-overview';
import ProductInventoryTable from '@/components/admin/inventory/product-inventory-table';
import RecentTransactions from '@/components/admin/inventory/recent-transactions';
import ImportStockModal from '@/components/admin/inventory/import-stock-modal';
import InventoryImportModal from '@/components/admin/inventory/inventory-import-modal';
import ExportReceiptsModal from '@/components/admin/inventory/export-receipts-modal';
import { inventoryService, InventoryProduct, ImportStockRequest } from '@/services/inventory-service';

const { Title } = Typography;

export default function InventoryPage() {
  const { message } = App.useApp();
  const [overviewStats, setOverviewStats] = useState({
    totalUniqueProducts: 0,
    totalStockUnits: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
  });
  const [products, setProducts] = useState<InventoryProduct[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [keyword, setKeyword] = useState('');
  const [sortBy, setSortBy] = useState('default');

  const [importModalOpen, setImportModalOpen] = useState(false);
  const [excelImportModalOpen, setExcelImportModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<{ id: number, name: string } | null>(null);

  // NOTE: This uses dummy data for now as the backend API URL/fetch mechanism needs to be wired up.
  // We can easily replace this with actual fetch calls.
  useEffect(() => {
    async function fetchData() {
      try {
        const [overviewData, productsData] = await Promise.all([
          inventoryService.getOverviewStats(),
          inventoryService.getProducts(pagination.current, pagination.pageSize, keyword, sortBy)
        ]);

        setOverviewStats(overviewData);
        setProducts(productsData.content);
        setPagination(prev => ({ ...prev, total: productsData.totalElements }));
      } catch (error) {
        console.error('Error fetching inventory data:', error);
        message.error(APP_TEXT.ADMIN_INVENTORY.FETCH_ERROR);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [pagination.current, pagination.pageSize, keyword, sortBy, refreshTrigger, message]);

  const handleSearch = (kw: string) => {
    setLoading(true);
    setKeyword(kw);
    setPagination(prev => ({ ...prev, current: 1 }));
  };

  const handleSort = (sort: string) => {
    setLoading(true);
    setSortBy(sort);
  };

  const handlePageChange = (page: number, pageSize: number) => {
    setLoading(true);
    setPagination(prev => ({ ...prev, current: page, pageSize }));
  };

  const openImportModal = (product: InventoryProduct) => {
    setSelectedProduct({ id: product.productId, name: product.name });
    setImportModalOpen(true);
  };

  const handleImportSave = async (data: ImportStockRequest) => {
    try {
      await inventoryService.addStock({
        productId: data.productId,
        quantity: data.quantity,
        importPrice: data.importPrice,
        sellingPrice: data.sellingPrice,
        note: data.note
      });
      message.success(APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.SUCCESS_MSG);
      setLoading(true);
      setRefreshTrigger(prev => prev + 1);
    } catch (error) {
      console.error('Error importing stock:', error);
      message.error(APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.ERROR_MSG);
      throw error;
    }
  };

  return (
    <div className="p-4 sm:p-6 pb-20 bg-background">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <Title level={3} className="!mb-1 text-on-surface">{APP_TEXT.ADMIN_INVENTORY.PAGE_TITLE}</Title>
          {/* <Breadcrumb
            items={[
              { href: '/admin', title: <HomeOutlined /> },
              { title: APP_TEXT.ADMIN_INVENTORY.PAGE_TITLE },
            ]}
          /> */}
        </div>
        <div className="flex flex-col min-[400px]:flex-row gap-2 w-full sm:w-auto">
          <Button
            size="large"
            icon={<DownloadOutlined />}
            onClick={() => setExcelImportModalOpen(true)}
            className="w-full min-[400px]:w-auto font-semibold bg-surface! text-primary! border-primary/30 hover:bg-primary/5 rounded-xl flex items-center justify-center"
          >
            {APP_TEXT.ADMIN_INVENTORY.BTN_IMPORT_EXCEL}
          </Button>
          <Button
            size="large"
            icon={<DownloadOutlined />}
            onClick={() => setExportModalOpen(true)}
            className="w-full min-[400px]:w-auto font-semibold bg-surface text-tertiary! border-primary/30 hover:bg-primary/5 rounded-xl flex items-center justify-center"
          >
            {APP_TEXT.ADMIN_INVENTORY.BTN_EXPORT_EXCEL}
          </Button>
        </div>
      </div>

      <InventoryOverview stats={overviewStats} loading={loading} />

      <RecentTransactions
        refreshTrigger={refreshTrigger}
      />

      <ProductInventoryTable
        products={products}
        loading={loading}
        onSearch={handleSearch}
        onSort={handleSort}
        onAddStock={openImportModal}
        pagination={pagination}
        onPageChange={handlePageChange}
        tabCounts={{
          inStock: overviewStats.totalUniqueProducts - overviewStats.lowStockCount - overviewStats.outOfStockCount,
          lowStock: overviewStats.lowStockCount,
          outOfStock: overviewStats.outOfStockCount
        }}
      />

      <ImportStockModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onSave={handleImportSave}
        product={selectedProduct}
      />

      <InventoryImportModal
        isOpen={excelImportModalOpen}
        onClose={() => setExcelImportModalOpen(false)}
        onSuccess={() => {
          setRefreshTrigger(prev => prev + 1);
        }}
      />

      <ExportReceiptsModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
      />
    </div>
  );
}
