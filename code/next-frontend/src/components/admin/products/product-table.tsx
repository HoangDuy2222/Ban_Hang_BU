import React from 'react';
import { Product } from '@/types/product';
import { APP_TEXT } from '@/constants/text';
import { Button, Popconfirm, Tooltip } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';

interface ProductTableProps {
  products: Product[];
  onEdit: (product: Product) => void;
  onDelete: (id: number) => void;
}

export default function ProductTable({ products, onEdit, onDelete }: ProductTableProps) {
  const formatPrice = (price?: number) => {
    return price ? new Intl.NumberFormat('vi-VN').format(price) + 'đ' : '0đ';
  };

  if (!products || products.length === 0) {
    return (
      <div className="bg-surface p-8 text-center text-on-surface-variant rounded-lg shadow-sm border border-outline-variant">
        {APP_TEXT.ADMIN_PRODUCT.EMPTY_PRODUCTS}
      </div>
    );
  }

  const getStatusDisplay = (quantity: number, status: number) => {
    if (status === 0 || quantity === 0) {
      return { text: APP_TEXT.ADMIN_PRODUCT.STATUS_INACTIVE, color: 'bg-error-container text-on-error-container', dot: 'bg-error', bar: 'bg-error-container', barFill: 'bg-error', percent: 0 };
    }
    if (quantity < 50) {
      return { text: APP_TEXT.ADMIN_PRODUCT.STATUS_LOW_STOCK, color: 'bg-secondary-fixed text-on-secondary-fixed-variant', dot: 'bg-secondary', bar: 'bg-surface-variant', barFill: 'bg-secondary', percent: (quantity / 50) * 100 };
    }
    return { text: APP_TEXT.ADMIN_PRODUCT.STATUS_ACTIVE, color: 'bg-tertiary-fixed text-on-tertiary-fixed-variant', dot: 'bg-tertiary', bar: 'bg-surface-variant', barFill: 'bg-tertiary', percent: Math.min(100, (quantity / 500) * 100) };
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-outline-variant">
        <thead className="bg-surface-container">
          <tr>
            <th className="px-6 py-4 text-left text-xs font-bold text-on-surface-variant uppercase tracking-wider w-[250px]">{APP_TEXT.ADMIN_PRODUCT.TABLE_NAME_SKU}</th>
            <th className="px-6 py-4 text-left text-xs font-bold text-on-surface-variant uppercase tracking-wider">{APP_TEXT.ADMIN_PRODUCT.TABLE_CATEGORY}</th>
            <th className="px-6 py-4 text-left text-xs font-bold text-on-surface-variant uppercase tracking-wider">{APP_TEXT.ADMIN_PRODUCT.TABLE_PRICE}</th>
            <th className="px-6 py-4 text-left text-xs font-bold text-on-surface-variant uppercase tracking-wider">{APP_TEXT.ADMIN_PRODUCT.TABLE_STOCK}</th>
            <th className="px-6 py-4 text-center text-xs font-bold text-on-surface-variant uppercase tracking-wider">{APP_TEXT.ADMIN_PRODUCT.TABLE_STATUS}</th>
            <th className="px-6 py-4 text-right text-xs font-bold text-on-surface-variant uppercase tracking-wider">{APP_TEXT.ADMIN_PRODUCT.TABLE_ACTIONS}</th>
          </tr>
        </thead>
        <tbody className="bg-surface divide-y divide-outline-variant">
          {products.map((product) => {
            const statusData = getStatusDisplay(product.quantity || 0, product.status !== undefined ? product.status : 1);

            // Extract wholesale and retail prices from priceTiers if available
            let retailPrice = product.price;
            let wholesalePrice = null;
            let wholesaleMinQty = null;

            if (product.priceTiers && product.priceTiers.length > 0) {
              const retailTier = product.priceTiers.find(p => p.priceType === APP_TEXT.ADMIN_PRODUCT.PRICE_TYPE_RETAIL);
              const wholesaleTier = product.priceTiers.find(p => p.priceType === APP_TEXT.ADMIN_PRODUCT.PRICE_TYPE_WHOLESALE);
              if (retailTier) retailPrice = retailTier.sellingPrice;
              if (wholesaleTier) {
                wholesalePrice = wholesaleTier.sellingPrice;
                wholesaleMinQty = wholesaleTier.minQuantity;
              }
            }

            return (
              <tr key={product.id} className="hover:bg-surface-container transition-colors">
                <td className="px-6 py-5 max-w-[250px] whitespace-normal">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 flex-shrink-0 border border-outline-variant rounded-md overflow-hidden bg-surface p-1">
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.name} className="w-full h-full object-contain" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-outline">No Img</div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-on-surface line-clamp-2" title={product.name}>{product.name}</div>
                      <div className="text-xs text-on-surface-variant mt-1 truncate" title={product.sku}>{product.sku}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  {product.categoryName && (
                    <span className="bg-primary-fixed text-on-primary-fixed-variant text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">
                      {product.categoryName}
                    </span>
                  )}
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  <div className="flex flex-col gap-1">
                    <div className="text-sm">
                      <span className="font-bold text-on-surface">{formatPrice(retailPrice)}</span>
                      <span className="text-xs text-on-surface-variant ml-1">({APP_TEXT.ADMIN_PRODUCT.PRICE_TYPE_RETAIL})</span>
                    </div>
                    {wholesalePrice !== null && (
                      <div className="text-sm mt-1">
                        <span className="font-bold text-primary">{formatPrice(wholesalePrice)}</span>
                        <span className="text-xs text-on-surface-variant ml-1">({APP_TEXT.ADMIN_PRODUCT.PRICE_TYPE_WHOLESALE} {wholesaleMinQty ? `> ${wholesaleMinQty}` : ''})</span>
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  <div className="flex flex-col gap-2">
                    <div className="text-sm font-bold text-on-surface">
                      {product.quantity || 0} {product.unit || APP_TEXT.ADMIN_PRODUCT.UNIT_BOX}
                    </div>
                    <div className={`w-24 h-1.5 rounded-full ${statusData.bar} overflow-hidden`}>
                      <div
                        className={`h-full ${statusData.barFill} rounded-full`}
                        style={{ width: `${statusData.percent}%` }}
                      ></div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap text-center">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold ${statusData.color}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${statusData.dot}`}></span>
                    {statusData.text}
                  </span>
                </td>
                <td className="px-6 py-5 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end gap-2">
                    <Tooltip title={APP_TEXT.ADMIN_PRODUCT.BTN_EDIT}>
                      <Button
                        type="text"
                        icon={<EditOutlined className='text-primary!' />}
                        onClick={() => onEdit(product)}
                        className="text-outline hover:text-primary"
                      />
                    </Tooltip>

                    <Popconfirm
                      title={APP_TEXT.ADMIN_PRODUCT.DELETE_CONFIRM}
                      onConfirm={() => onDelete(product.id)}
                      okText={APP_TEXT.ADMIN_PRODUCT.BTN_AGREE}
                      cancelText={APP_TEXT.ADMIN_PRODUCT.BTN_CANCEL}
                      okButtonProps={{ danger: true }}
                    >
                      <Tooltip title={APP_TEXT.ADMIN_PRODUCT.BTN_DELETE}>
                        <Button
                          type="text"
                          danger
                          icon={<DeleteOutlined className='text-error!' />}
                          className="text-outline hover:text-error"
                        />
                      </Tooltip>
                    </Popconfirm>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
