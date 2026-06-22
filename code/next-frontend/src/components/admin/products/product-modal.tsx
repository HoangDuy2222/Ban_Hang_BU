import React, { useState, useEffect } from 'react';
import { APP_TEXT } from '@/constants/text';
import { Category, Product } from '@/types/product';
import MultiImageUploader from './multi-image-uploader';
import PriceListManager, { PriceListRow } from './price-list-manager';
import RichTextEditor from './rich-text-editor';
import { Modal, Input, Select, InputNumber, Button, App } from 'antd';

const { TextArea } = Input;

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Record<string, unknown>) => Promise<void>;
  product?: Product | null;
  categories: Category[];
  units?: import('@/types/product').Unit[];
}

export default function ProductModal({ isOpen, onClose, onSave, product, categories, units = [] }: ProductModalProps) {
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    categoryId: '',
    unitId: '',
    brand: '',
    origin: '',
    price: 0,
    quantity: 0,
    importPrice: 0,
    description: '',
    detail: '',
    videoUrl: '',
    status: 1,
    images: [] as string[],
  });
  const [priceLists, setPriceLists] = useState<PriceListRow[]>([]);

  useEffect(() => {
    const decodeHtml = (html: string) => {
      if (!html) return '';
      if (typeof document === 'undefined') return html;
      const txt = document.createElement("textarea");
      txt.innerHTML = html;
      return txt.value;
    };

    if (isOpen && product) {
      setFormData({
        name: product.name || '',
        sku: product.sku || '',
        categoryId: product.categoryId?.toString() || '',
        unitId: product.unitId?.toString() || '',
        brand: product.brand || '',
        origin: product.origin || '',
        price: product.price || 0,
        quantity: product.quantity || 0,
        importPrice: 0,
        description: product.description || '',
        detail: decodeHtml(product.detail || ''),
        videoUrl: product.videoUrl || '',
        status: product.status !== undefined ? product.status : 1,
        images: product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls : (product.imageUrl ? [product.imageUrl] : []),
      });

      if (product.priceTiers && product.priceTiers.length > 0) {
        setPriceLists(product.priceTiers.map((p, i) => ({
          id: `existing-${i}`,
          priceType: p.priceType as 'Sỉ' | 'Lẻ',
          sellingPrice: p.sellingPrice,
          minQuantity: p.minQuantity,
          maxQuantity: p.maxQuantity ?? null,
        })));
      } else {
        setPriceLists([]);
      }
    } else if (isOpen) {
      setFormData({
        name: '',
        sku: '',
        categoryId: '',
        unitId: '',
        brand: '',
        origin: '',
        price: 0,
        quantity: 0,
        importPrice: 0,
        description: '',
        detail: '',
        videoUrl: '',
        status: 1,
        images: [],
      });
      setPriceLists([]);
    }
  }, [isOpen, product]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRichTextChange = (value: string) => {
    setFormData(prev => ({ ...prev, detail: value }));
  };

  const handleSelectChange = (name: string, value: unknown) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImagesChange = (urls: string[]) => {
    setFormData(prev => ({ ...prev, images: urls }));
  };

  const handleSubmit = async () => {
    if (!formData.name || formData.price < 0 || formData.quantity < 0 || !formData.categoryId || (!product && !formData.importPrice)) {
      message.error(APP_TEXT.ADMIN_PRODUCT.ERROR_REQUIRED);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        categoryId: formData.categoryId ? Number(formData.categoryId) : null,
        unitId: formData.unitId ? Number(formData.unitId) : null,
        price: Number(formData.price),
        quantity: Number(formData.quantity),
        importPrice: formData.importPrice ? Number(formData.importPrice) : null,
        status: Number(formData.status),
        priceLists: priceLists.map(p => ({
          priceType: p.priceType,
          sellingPrice: Number(p.sellingPrice),
          minQuantity: Number(p.minQuantity),
          maxQuantity: p.maxQuantity ? Number(p.maxQuantity) : null,
        })),
      };
      await onSave(payload);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={
        <div className="text-xl font-semibold pb-2 border-b mb-4">
          {product ? APP_TEXT.ADMIN_PRODUCT.MODAL_EDIT_TITLE : APP_TEXT.ADMIN_PRODUCT.MODAL_ADD_TITLE}
        </div>
      }
      open={isOpen}
      onCancel={onClose}
      width={800}
      footer={[
        <Button key="cancel" onClick={onClose} disabled={loading}>
          {APP_TEXT.ADMIN_PRODUCT.BTN_CANCEL}
        </Button>,
        <Button key="submit" type="primary" loading={loading} onClick={handleSubmit}>
          {APP_TEXT.ADMIN_PRODUCT.BTN_SAVE}
        </Button>
      ]}
      style={{ top: 40 }}
      styles={{ body: { maxHeight: '70vh', overflowY: 'auto' } }}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="col-span-1">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_NAME} <span className="text-error">*</span></label>
          <Input required name="name" value={formData.name} onChange={handleChange} />
        </div>
        <div className="col-span-1">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_SKU}</label>
          <Input name="sku" value={formData.sku} onChange={handleChange} />
        </div>

        <div className="col-span-1">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_CATEGORY} <span className="text-error">*</span></label>
          <Select
            value={formData.categoryId || undefined}
            onChange={(val) => handleSelectChange('categoryId', val)}
            className="w-full"
            placeholder={APP_TEXT.ADMIN_PRODUCT.FORM_CATEGORY_PLACEHOLDER}
            options={categories.map(c => {
              const hasChildren = categories.some(child => child.parentId === c.id);
              return {
                value: c.id?.toString(),
                label: hasChildren ? `${c.name} ${APP_TEXT.ADMIN_PRODUCT.CATEGORY_HAS_CHILDREN}` : c.name,
                disabled: hasChildren
              };
            })}
          />
        </div>
        <div className="col-span-1">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_BRAND}</label>
          <Input name="brand" value={formData.brand} onChange={handleChange} />
        </div>

        <div className="col-span-1">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_PRICE} <span className="text-error">*</span></label>
          <InputNumber
            min={0}
            value={formData.price}
            onChange={(val) => handleSelectChange('price', val)}
            className="w-full"
          />
        </div>
        <div className="col-span-1">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_QUANTITY} <span className="text-error">*</span></label>
          <InputNumber
            min={0}
            value={formData.quantity}
            onChange={(val) => handleSelectChange('quantity', val)}
            className="w-full"
            disabled={!!product}
          />
          {!!product && <div className="text-xs text-on-surface-variant mt-1">{APP_TEXT.ADMIN_PRODUCT.QUANTITY_WARNING}</div>}
        </div>
        {!product && (
          <div className="col-span-1">
            <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_IMPORT_PRICE}</label>
            <InputNumber
              min={0}
              value={formData.importPrice}
              onChange={(val) => handleSelectChange('importPrice', val)}
              className="w-full"
            />
          </div>
        )}

        <div className="col-span-1">
          <label className="block text-sm font-medium mb-1">Đơn vị tính</label>
          <Select
            value={formData.unitId || undefined}
            onChange={(val) => handleSelectChange('unitId', val)}
            className="w-full"
            placeholder="Chọn đơn vị tính..."
            options={units.map(u => ({
              value: u.id?.toString(),
              label: u.name
            }))}
          />
        </div>

        <div className="col-span-1">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_ORIGIN}</label>
          <Input name="origin" value={formData.origin} onChange={handleChange} />
        </div>
        <div className="col-span-1">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.TABLE_STATUS}</label>
          <Select
            value={formData.status}
            onChange={(val) => handleSelectChange('status', val)}
            className="w-full"
            options={[
              { value: 1, label: APP_TEXT.ADMIN_PRODUCT.STATUS_ACTIVE },
              { value: 0, label: APP_TEXT.ADMIN_PRODUCT.STATUS_INACTIVE },
            ]}
          />
        </div>

        <div className="col-span-1 md:col-span-2">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_IMAGES_LIMIT}</label>
          <MultiImageUploader images={formData.images} onChange={handleImagesChange} maxCount={5} />
        </div>

        <div className="col-span-1 md:col-span-2">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_VIDEO}</label>
          <Input name="videoUrl" placeholder={APP_TEXT.ADMIN_PRODUCT.FORM_VIDEO_PLACEHOLDER} value={formData.videoUrl} onChange={handleChange} />
        </div>

        <div className="col-span-1 md:col-span-2">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_DESCRIPTION}</label>
          <TextArea name="description" value={formData.description} onChange={handleChange} rows={2} />
        </div>

        <div className="col-span-1 md:col-span-2">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_DETAIL_LABEL}</label>
          <RichTextEditor value={formData.detail} onChange={handleRichTextChange} placeholder={APP_TEXT.ADMIN_PRODUCT.FORM_DETAIL_PLACEHOLDER} />
        </div>

        <div className="col-span-1 md:col-span-2 border-t pt-4 mt-2">
          <PriceListManager priceLists={priceLists} onChange={setPriceLists} />
        </div>
      </div>
    </Modal>
  );
}
