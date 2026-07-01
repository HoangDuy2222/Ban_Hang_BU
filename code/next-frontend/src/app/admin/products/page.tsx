'use client';

import React, { useEffect, useState } from 'react';
import { Product, Category } from '@/types/product';
import { productService } from '@/services/product-service';
import { APP_TEXT } from '@/constants/text';
import ProductTable from '@/components/admin/products/product-table';
import ProductModal from '@/components/admin/products/product-modal';
import ProductImportModal from '@/components/admin/products/product-import-modal';
import { useRouter } from 'next/navigation';
import { Button, Input, Pagination, Select, Spin, Space, App } from 'antd';
import { SearchOutlined, FilterOutlined, PlusOutlined, AppstoreOutlined, DownloadOutlined } from '@ant-design/icons';

export default function AdminProductsPage() {
  const router = useRouter();
  const { message } = App.useApp();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [units, setUnits] = useState<import('@/types/product').Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Filters
  const [keyword, setKeyword] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Category Modal State (Removed)

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await productService.getProducts({
        page,
        pageSize: 10,
        keyword: keyword || undefined,
        categoryId: categoryId ? Number(categoryId) : undefined,
      });
      setProducts(res.items || []);
      setTotalPages(res.totalPages || 1);
      setTotalItems(res.total || 0);
    } catch (error) {
      message.error(APP_TEXT.ADMIN_PRODUCT.FETCH_ERROR);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategoriesAndUnits = async () => {
    try {
      const [cats, uns] = await Promise.all([
        productService.getCategories(),
        productService.getUnits()
      ]);
      setCategories(cats || []);
      setUnits(uns || []);
    } catch (error) {
      message.error(APP_TEXT.ADMIN_CATEGORY.FETCH_ERROR);
    }
  };

  useEffect(() => {
    fetchCategoriesAndUnits();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [page, keyword, categoryId]);

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await productService.deleteProduct(id);
      message.success(APP_TEXT.ADMIN_PRODUCT.DELETE_SUCCESS);
      fetchProducts();
    } catch (error) {
      message.error(APP_TEXT.ADMIN_PRODUCT.DELETE_ERROR);
    }
  };

  const handleSaveProduct = async (data: Record<string, unknown>) => {
    try {
      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, data);
      } else {
        await productService.createProduct(data);
      }
      message.success(APP_TEXT.ADMIN_PRODUCT.SAVE_SUCCESS);
      setIsModalOpen(false);
      fetchProducts();
    } catch (error) {
      message.error(APP_TEXT.ADMIN_PRODUCT.SAVE_ERROR);
    }
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">

      {/* Top Header Row with Title, Search, and Add Button */}
      <div className="bg-surface border border-outline-variant rounded-lg p-4 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            <h1 className="text-2xl font-bold text-on-surface shrink-0">{APP_TEXT.ADMIN_PRODUCT.PAGE_TITLE}</h1>
            <div className="flex items-center gap-1.5 bg-primary/10 text-primary px-3.5 py-1.5 rounded-full border border-primary/20 shadow-sm transition-all hover:bg-primary/15 hover:shadow-md cursor-default">
              <AppstoreOutlined className="text-sm mb-0.5" />
              <span className="text-sm font-extrabold">{totalItems}</span>
              <span className="text-xs font-semibold tracking-wide">Sản phẩm</span>
            </div>
          </div>
          <div className="flex flex-col min-[400px]:flex-row items-stretch min-[400px]:items-center gap-3 w-full sm:w-auto">
            <Button size="large" icon={<DownloadOutlined />} onClick={() => setIsImportModalOpen(true)} className="w-full min-[400px]:w-auto font-semibold bg-surface text-primary border-primary/30 hover:bg-primary/5">
              Nhập Excel
            </Button>
            <Button type="primary" size="large" icon={<PlusOutlined />} onClick={openAddModal} className="w-full min-[400px]:w-auto font-semibold">
              {APP_TEXT.ADMIN_PRODUCT.ADD_PRODUCT}
            </Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row w-full items-stretch sm:items-center gap-3">
          <Input
            prefix={<SearchOutlined className="text-on-surface-variant" />}
            placeholder={APP_TEXT.ADMIN_PRODUCT.SEARCH_PLACEHOLDER}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="flex-1"
            size="large"
          />
          <Select
            placeholder={
              <div className="flex items-center gap-1.5 text-on-surface-variant">
                <FilterOutlined />
                <span>{APP_TEXT.ADMIN_PRODUCT.FILTER_CATEGORY}</span>
              </div>
            }
            size="large"
            allowClear
            value={categoryId || undefined}
            onChange={(value) => { setCategoryId(value || ''); setPage(1); }}
            options={[
              { label: APP_TEXT.ADMIN_PRODUCT.FILTER_ALL, value: '' },
              ...categories.map(cat => ({ label: cat.name, value: String(cat.id) }))
            ]}
            className="w-full sm:w-48 shrink-0 rounded-lg *:rounded-lg"
          />
        </div>
      </div>



      {loading ? (
        <div className="flex justify-center py-12">
          <Spin size="large" />
        </div>
      ) : (
        <div className="bg-surface rounded-lg shadow-sm border border-outline-variant overflow-hidden">
          <div className="overflow-x-auto">
            <ProductTable
              products={products}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </div>

          <div className="bg-surface-container border-t border-outline-variant px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="text-sm text-on-surface-variant">
              {APP_TEXT.ADMIN_PRODUCT.SHOWING_PAGINATION
                .replace('{start}', String((page - 1) * 10 + 1))
                .replace('{end}', String(Math.min(page * 10, totalItems)))
                .replace('{total}', String(totalItems))}
            </div>

            <Pagination
              current={page}
              total={totalItems}
              pageSize={10}
              onChange={setPage}
              showSizeChanger={false}
            />
          </div>
        </div>
      )}

      <ProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveProduct}
        product={editingProduct}
        categories={categories}
        units={units}
      />

      <ProductImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={() => {
          setPage(1);
          fetchProducts();
        }}
      />

    </div>
  );
}
