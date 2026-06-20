import React, { useState, useEffect } from 'react';
import { Modal, Input, InputNumber, Button, App } from 'antd';
import { APP_TEXT } from '@/constants/text';

const { TextArea } = Input;

interface ImportStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { productId: number; quantity: number; importPrice: number; note: string }) => Promise<void>;
  product: { id: number; name: string } | null;
}

export default function ImportStockModal({ isOpen, onClose, onSave, product }: ImportStockModalProps) {
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    quantity: 0,
    importPrice: 0,
    note: ''
  });

  useEffect(() => {
    if (isOpen) {
      setFormData({
        quantity: 0,
        importPrice: 0,
        note: ''
      });
    }
  }, [isOpen]);

  const handleSubmit = async () => {
    if (!product) return;
    if (formData.quantity <= 0 || formData.importPrice <= 0) {
      message.error(APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.VALIDATION_ERROR);
      return;
    }

    setLoading(true);
    try {
      await onSave({
        productId: product.id,
        quantity: Number(formData.quantity),
        importPrice: Number(formData.importPrice),
        note: formData.note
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
          <Input value={product?.name || ''} disabled className="bg-surface-container text-on-surface-variant" />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.QUANTITY_LABEL} <span className="text-error">*</span></label>
          <InputNumber
            min={1}
            value={formData.quantity}
            onChange={(val) => setFormData(prev => ({ ...prev, quantity: val || 0 }))}
            className="w-full"
            placeholder={APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.QUANTITY_PLACEHOLDER}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.PRICE_LABEL} <span className="text-error">*</span></label>
          <InputNumber
            min={0}
            value={formData.importPrice}
            onChange={(val) => setFormData(prev => ({ ...prev, importPrice: val || 0 }))}
            className="w-full"
            placeholder={APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.PRICE_PLACEHOLDER}
            formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            parser={(value) => value!.replace(/\$\s?|(,*)/g, '') as unknown as number}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.NOTE_LABEL}</label>
          <TextArea
            rows={3}
            value={formData.note}
            onChange={(e) => setFormData(prev => ({ ...prev, note: e.target.value }))}
            placeholder={APP_TEXT.ADMIN_INVENTORY.IMPORT_MODAL.NOTE_PLACEHOLDER}
          />
        </div>
      </div>
    </Modal>
  );
}
