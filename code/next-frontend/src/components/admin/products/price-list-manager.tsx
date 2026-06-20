'use client';

import React from 'react';
import { APP_TEXT } from '@/constants/text';
import { Button, Select, InputNumber } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';

export interface PriceListRow {
  id: string; // unique temp id for UI
  priceType: 'Sỉ' | 'Lẻ';
  sellingPrice: number;
  minQuantity: number;
  maxQuantity: number | null;
}

interface PriceListManagerProps {
  priceLists: PriceListRow[];
  onChange: (lists: PriceListRow[]) => void;
}

export default function PriceListManager({ priceLists, onChange }: PriceListManagerProps) {
  const addRow = () => {
    const newRow: PriceListRow = {
      id: Math.random().toString(36).substring(7),
      priceType: 'Lẻ',
      sellingPrice: 0,
      minQuantity: 1,
      maxQuantity: null,
    };
    onChange([...priceLists, newRow]);
  };

  const removeRow = (id: string) => {
    onChange(priceLists.filter(p => p.id !== id));
  };

  const updateRow = (id: string, field: keyof PriceListRow, value: string | number | null) => {
    const newLists = priceLists.map(p => {
      if (p.id === id) {
        return { ...p, [field]: value };
      }
      return p;
    });
    onChange(newLists);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-between items-center">
        <label className="text-sm font-medium text-on-surface-variant">{APP_TEXT.ADMIN_PRODUCT.FORM_PRICE_LIST}</label>
        <Button
          type="dashed"
          icon={<PlusOutlined />}
          onClick={addRow}
          className="text-sm font-medium"
        >
          {APP_TEXT.ADMIN_PRODUCT.PRICE_ADD_ROW}
        </Button>
      </div>

      {priceLists.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-outline-variant text-sm">
            <thead>
              <tr className="bg-surface-container">
                <th className="px-3 py-2 text-left font-medium text-on-surface-variant uppercase">{APP_TEXT.ADMIN_PRODUCT.PRICE_TYPE}</th>
                <th className="px-3 py-2 text-left font-medium text-on-surface-variant uppercase">{APP_TEXT.ADMIN_PRODUCT.PRICE_AMOUNT}</th>
                <th className="px-3 py-2 text-left font-medium text-on-surface-variant uppercase">{APP_TEXT.ADMIN_PRODUCT.PRICE_MIN_QTY}</th>
                <th className="px-3 py-2 text-left font-medium text-on-surface-variant uppercase">{APP_TEXT.ADMIN_PRODUCT.PRICE_MAX_QTY}</th>
                <th className="px-3 py-2 text-center font-medium text-on-surface-variant uppercase">{APP_TEXT.ADMIN_PRODUCT.ACTION_DELETE}</th>
              </tr>
            </thead>
            <tbody className="bg-surface divide-y divide-outline-variant">
              {priceLists.map((row) => (
                <tr key={row.id}>
                  <td className="px-3 py-2">
                    <Select
                      value={row.priceType}
                      onChange={(value) => updateRow(row.id, 'priceType', value)}
                      className="w-full"
                      options={[
                        { value: 'Lẻ', label: APP_TEXT.ADMIN_PRODUCT.PRICE_TYPE_RETAIL },
                        { value: 'Sỉ', label: APP_TEXT.ADMIN_PRODUCT.PRICE_TYPE_WHOLESALE }
                      ]}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <InputNumber
                      value={row.sellingPrice}
                      onChange={(value) => updateRow(row.id, 'sellingPrice', value || 0)}
                      className="w-full"
                      min={0}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <InputNumber
                      value={row.minQuantity}
                      onChange={(value) => updateRow(row.id, 'minQuantity', value || 1)}
                      className="w-full"
                      min={1}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <InputNumber
                      value={row.maxQuantity || undefined}
                      onChange={(value) => updateRow(row.id, 'maxQuantity', value || null)}
                      className="w-full"
                      placeholder={APP_TEXT.ADMIN_PRODUCT.PRICE_UNLIMITED}
                      min={1}
                    />
                  </td>
                  <td className="px-3 py-2 text-center">
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => removeRow(row.id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-on-surface-variant italic">{APP_TEXT.ADMIN_PRODUCT.PRICE_EMPTY}</p>
      )}
    </div>
  );
}
