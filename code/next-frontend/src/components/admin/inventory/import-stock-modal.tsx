import React, { useState, useEffect } from 'react';
import { Modal, Input, InputNumber, Button, App } from 'antd';
import { APP_TEXT } from '@/constants/text';
import { importStockSchema } from '@/schemas/admin';

const { TextArea } = Input;

interface ImportStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { productId: number; quantity: number; importPrice: number; sellingPrice?: number; note: string }) => Promise<void>;
  product: { id: number; name: string } | null;
}

export default function ImportStockModal({ isOpen, onClose, onSave, product }: ImportStockModalProps) {
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    quantity: 0 as string | number,
    importPrice: 0 as string | number,
    sellingPrice: undefined as string | number | undefined,
    note: ''
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (isOpen) {
      setFormData({
        quantity: 0,
        importPrice: 0,
        sellingPrice: undefined,
        note: ''
      });
      setErrors({});
    }
  }, [isOpen]);

  const handleSubmit = async () => {
    if (!product) return;

    const result = importStockSchema.safeParse({
      quantity: formData.quantity,
      importPrice: formData.importPrice,
      sellingPrice: formData.sellingPrice,
      note: formData.note
    });

    if (!result.success) {
      const fieldErrors: { [key: string]: string } = {};
      result.error.issues.forEach(err => {
        if (err.path[0]) {
          fieldErrors[err.path[0].toString()] = err.message;
        }
      });
      setErrors(fieldErrors);
      message.error(APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.VALIDATION_ERROR || 'Vui lòng kiểm tra lại thông tin');
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      await onSave({
        productId: product.id,
        quantity: result.data.quantity,
        importPrice: result.data.importPrice,
        sellingPrice: result.data.sellingPrice,
        note: result.data.note || ''
      });
      message.success(APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.SUCCESS_MSG);
      onClose();
    } catch (error) {
      message.error(APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.ERROR_MSG);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={<div className="text-xl font-semibold pb-2 border-b mb-4">{APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.TITLE}</div>}
      open={isOpen}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose} disabled={loading}>
          {APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.BTN_CANCEL}
        </Button>,
        <Button key="submit" type="primary" loading={loading} onClick={handleSubmit}>
          {APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.BTN_SUBMIT}
        </Button>
      ]}
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.PRODUCT_LABEL}</label>
          <Input value={product?.name || ''} disabled className="bg-surface-container text-on-surface-variant h-10 rounded-xl" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.QUANTITY_LABEL} <span className="text-error">*</span></label>
          <InputNumber
            stringMode
            value={formData.quantity}
            onChange={(val) => {
              setFormData(prev => ({ ...prev, quantity: val || 0 }));
              if (errors.quantity) setErrors(prev => ({ ...prev, quantity: '' }));
            }}
            className="w-full h-10 rounded-xl flex items-center"
            style={{ width: '100%' }}
            status={errors.quantity ? 'error' : ''}
            placeholder={APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.QUANTITY_PLACEHOLDER}
          />
          {errors.quantity && <div className="text-error text-xs mt-1">{errors.quantity}</div>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.PRICE_LABEL} <span className="text-error">*</span></label>
          <InputNumber
            stringMode
            value={formData.importPrice}
            onChange={(val) => {
              setFormData(prev => ({ ...prev, importPrice: val || 0 }));
              if (errors.importPrice) setErrors(prev => ({ ...prev, importPrice: '' }));
            }}
            className="w-full h-10 rounded-xl flex items-center"
            style={{ width: '100%' }}
            status={errors.importPrice ? 'error' : ''}
            placeholder={APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.PRICE_PLACEHOLDER}
            formatter={(value) => value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}
            parser={(value) => value ? value.replace(/\$\s?|(,*)/g, '') : ''}
          />
          {errors.importPrice && <div className="text-error text-xs mt-1">{errors.importPrice}</div>}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            {APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.SELLING_PRICE_LABEL}
            <span className="ml-1 text-xs font-normal text-on-surface-variant/60">{APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.LABEL_OPTIONAL}</span>
          </label>
          <InputNumber
            stringMode
            min={0}
            value={formData.sellingPrice}
            onChange={(val) => {
              setFormData(prev => ({ ...prev, sellingPrice: val ?? undefined }));
              if (errors.sellingPrice) setErrors(prev => ({ ...prev, sellingPrice: '' }));
            }}
            className="w-full h-10 rounded-xl flex items-center"
            style={{ width: '100%' }}
            status={errors.sellingPrice ? 'error' : ''}
            placeholder={APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.SELLING_PRICE_PLACEHOLDER}
            formatter={(value) => value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}
            parser={(value) => value ? value.replace(/\$\s?|(,*)/g, '') : ''}
          />
          {errors.sellingPrice && <div className="text-error text-xs mt-1">{errors.sellingPrice}</div>}
          <div className="text-xs mt-1 text-on-surface-variant/70">💡 {APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.SELLING_PRICE_HINT}</div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.NOTE_LABEL}</label>
          <TextArea
            rows={3}
            value={formData.note}
            onChange={(e) => setFormData(prev => ({ ...prev, note: e.target.value }))}
            placeholder={APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.NOTE_PLACEHOLDER}
            className="rounded-xl pt-2"
          />
        </div>
      </div>
    </Modal>
  );
}
