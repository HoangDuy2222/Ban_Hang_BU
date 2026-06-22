'use client';

import React, { useEffect, useState } from 'react';
import { Product, Category } from '@/types/product';
import { productService } from '@/services/product-service';
import { APP_TEXT } from '@/constants/text';
import ProductTable from '@/components/admin/products/product-table';
import ProductModal from '@/components/admin/products/product-modal';
import CategoryManagerModal from '@/components/admin/products/category-manager-modal';
import { Button, Input, Pagination, Select, Spin, Space, App } from 'antd';
import { SearchOutlined, FilterOutlined, PlusOutlined } from '@ant-design/icons';

export default function AdminProductsPage() {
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
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Category Modal State
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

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
    <div className="space-y-6 p-6">

      {/* Top Header Row with Title, Search, and Add Button */}
      <div className="bg-surface border border-outline-variant rounded-lg p-4 flex flex-col md:flex-row justify-between items-center gap-4">
        <h1 className="text-2xl font-bold text-on-surface shrink-0">{APP_TEXT.ADMIN_PRODUCT.PAGE_TITLE}</h1>

        <div className="flex-1 w-full md:max-w-2xl flex items-center gap-2">
          <Input
            prefix={<SearchOutlined className="text-on-surface-variant" />}
            placeholder={APP_TEXT.ADMIN_PRODUCT.SEARCH_PLACEHOLDER}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="flex-1"
            size="large"
          />
        </div>

        <Button type="primary" size="large" icon={<PlusOutlined />} onClick={openAddModal} className="font-semibold shrink-0">
          {APP_TEXT.ADMIN_PRODUCT.ADD_PRODUCT}
        </Button>
      </div>

      {/* Category filter section */}
      <div className="bg-surface border border-outline-variant rounded-lg p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-xl text-primary">{APP_TEXT.ADMIN_PRODUCT.TABLE_CATEGORY}</h2>
          <Button type="primary" icon={<PlusOutlined />} className="font-semibold text-sm" onClick={() => setIsCategoryModalOpen(true)}>
            {APP_TEXT.ADMIN_CATEGORY.MODAL_TITLE}
          </Button>
        </div>
        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
          <div
            className={`flex items-center gap-2 px-4 py-2 rounded-full cursor-pointer transition-colors whitespace-nowrap border ${!categoryId ? 'bg-primary border-primary text-on-primary font-semibold shadow-sm' : 'bg-surface border-outline-variant text-on-surface hover:bg-surface-container'}`}
            onClick={() => { setCategoryId(''); setPage(1); }}
          >
            <span>{APP_TEXT.ADMIN_PRODUCT.FILTER_ALL}</span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${!categoryId ? 'bg-white/20 text-white' : 'bg-surface-dim text-on-surface-variant'}`}>
              {categories.filter(c => !c.parentId).reduce((acc, cat) => acc + (cat.productCount || 0), 0)}
            </span>
          </div>
          {categories.map(cat => (
            <div
              key={cat.id}
              className={`flex items-center gap-2 px-4 py-2 rounded-full cursor-pointer transition-colors whitespace-nowrap border ${categoryId === String(cat.id) ? 'bg-primary border-primary text-on-primary font-semibold shadow-sm' : 'bg-surface border-outline-variant text-on-surface hover:bg-surface-container'}`}
              onClick={() => { setCategoryId(String(cat.id)); setPage(1); }}
            >
              <span>{cat.name}</span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${categoryId === String(cat.id) ? 'bg-white/20 text-white' : 'bg-surface-dim text-on-surface-variant'}`}>
                {cat.productCount || 0}
              </span>
            </div>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Spin size="large" />
        </div>
      ) : (
        <div className="bg-surface rounded-lg shadow-sm border border-outline-variant overflow-hidden">
          <ProductTable
            products={products}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />

          <div className="bg-surface-container border-t border-outline-variant px-6 py-4 flex items-center justify-between">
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

      <CategoryManagerModal
        open={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onCategoriesUpdated={fetchCategoriesAndUnits}
      />
    </div>
  );
}
