'use client';

import React, { useEffect, useState } from 'react';
import { Breadcrumb, Typography, App } from 'antd';
import { HomeOutlined } from '@ant-design/icons';
import { APP_TEXT } from '@/constants/text';
import InventoryOverview from '@/components/admin/inventory/inventory-overview';
import ProductInventoryTable from '@/components/admin/inventory/product-inventory-table';
import RecentTransactions from '@/components/admin/inventory/recent-transactions';
import ImportStockModal from '@/components/admin/inventory/import-stock-modal';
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
  const [selectedProduct, setSelectedProduct] = useState<{id: number, name: string} | null>(null);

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
    <div className="p-6 pb-20 bg-background min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <div>
          <Title level={3} className="!mb-1 text-on-surface">{APP_TEXT.ADMIN_INVENTORY.PAGE_TITLE}</Title>
          <Breadcrumb
            items={[
              { href: '/admin', title: <HomeOutlined /> },
              { title: APP_TEXT.ADMIN_INVENTORY.PAGE_TITLE },
            ]}
          />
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
    </div>
  );
}
