import React, { useState, useEffect } from 'react';
import { APP_TEXT } from '@/constants/text';
import { Category, Product } from '@/types/product';
import MultiImageUploader from './multi-image-uploader';
import ImageUploader from '@/components/admin/products/image-uploader';
import PriceListManager, { PriceListRow } from './price-list-manager';
import RichTextEditor from './rich-text-editor';
import { Modal, Input, Select, InputNumber, Button, App, Divider, Space } from 'antd';
import { PlusOutlined, DeleteOutlined, ExclamationCircleFilled } from '@ant-design/icons';
import { productSchema, categorySchema } from '@/schemas/admin';
import { productService } from '@/services/product-service';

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
  const { message, modal } = App.useApp();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    categoryId: '',
    unitId: '',
    brand: '',
    origin: '',
    price: null as number | null | string,
    quantity: 0 as number | null | string,
    importPrice: 0 as number | null | string,
    description: '',
    detail: '',
    videoUrl: '',
    status: 1,
    images: [] as string[],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [priceLists, setPriceLists] = useState<PriceListRow[]>([]);

  const [localUnits, setLocalUnits] = useState<import('@/types/product').Unit[]>([]);
  const [newUnitName, setNewUnitName] = useState('');
  const [isAddingUnit, setIsAddingUnit] = useState(false);

  const [localCategories, setLocalCategories] = useState<Category[]>([]);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryData, setNewCategoryData] = useState({ name: '', parentId: null as string | null, description: '', image: undefined as string | undefined });
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [categoryErrors, setCategoryErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setLocalUnits(units);
  }, [units]);

  useEffect(() => {
    setLocalCategories(categories);
  }, [categories]);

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
        price: null,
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
    setErrors({});
  }, [isOpen, product]);

  const validateField = (name: string, data: typeof formData) => {
    const payloadForValidation = {
      ...data,
      categoryId: data.categoryId ? Number(data.categoryId) : 0,
      unitId: data.unitId ? Number(data.unitId) : undefined,
      price: data.price !== null && data.price !== undefined && data.price !== '' ? Number(data.price) : undefined,
      quantity: data.quantity !== null && data.quantity !== undefined && data.quantity !== '' ? Number(data.quantity) : undefined,
      importPrice: data.importPrice !== null && data.importPrice !== undefined && data.importPrice !== '' ? Number(data.importPrice) : undefined,
      status: Number(data.status),
      isNew: !product,
    };
    const validationResult = productSchema.safeParse(payloadForValidation);
    if (!validationResult.success) {
      const issue = validationResult.error.issues.find(i => String(i.path[0]) === name);
      setErrors(prev => ({ ...prev, [name]: issue ? issue.message : '' }));
    } else {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const newData = { ...formData, [name]: value };
    setFormData(newData);
    validateField(name, newData);
  };

  const handleRichTextChange = (value: string) => {
    const newData = { ...formData, detail: value };
    setFormData(newData);
    validateField('detail', newData);
  };

  const handleSelectChange = (name: string, value: any) => {
    const newData = { ...formData, [name]: value };
    setFormData(newData);
    validateField(name, newData);
  };

  const handleImagesChange = (urls: string[]) => {
    setFormData(prev => ({ ...prev, images: urls }));
  };

  const handleAddUnit = async (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
    e.preventDefault();
    if (!newUnitName.trim()) return;
    try {
      setIsAddingUnit(true);
      const newUnit = await productService.createUnit(newUnitName.trim());
      setLocalUnits(prev => [...prev, newUnit]);
      setFormData(prev => ({ ...prev, unitId: newUnit.id.toString() }));
      setNewUnitName('');
      message.success(APP_TEXT.ADMIN_PRODUCT.ADD_UNIT_SUCCESS);
    } catch (error) {
      message.error(APP_TEXT.ADMIN_PRODUCT.ADD_UNIT_ERROR);
    } finally {
      setIsAddingUnit(false);
    }
  };

  const handleOpenCategoryModal = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsCategoryModalOpen(true);
    setNewCategoryData({ name: '', parentId: null, description: '', image: undefined });
    setCategoryErrors({});
  };

  const handleSubmitCategory = async () => {
    setCategoryErrors({});
    const payloadForValidation = {
      name: newCategoryData.name.trim(),
      description: newCategoryData.description,
      imageUrl: newCategoryData.image,
      parentId: newCategoryData.parentId ? Number(newCategoryData.parentId) : null,
    };

    const validationResult = categorySchema.safeParse(payloadForValidation);
    if (!validationResult.success) {
      const newErrors: Record<string, string> = {};
      validationResult.error.issues.forEach(issue => {
        if (issue.path[0] !== undefined) {
          newErrors[String(issue.path[0])] = issue.message;
        }
      });
      setCategoryErrors(newErrors);
      message.error('Vui lòng kiểm tra lại thông tin danh mục');
      return;
    }

    try {
      setIsAddingCategory(true);
      const newCat = await productService.createCategory({ 
        name: newCategoryData.name.trim(), 
        parentId: newCategoryData.parentId ? Number(newCategoryData.parentId) : null,
        description: newCategoryData.description,
        image: newCategoryData.image
      });
      setLocalCategories(prev => [...prev, newCat]);
      setFormData(prev => ({ ...prev, categoryId: newCat.id.toString() }));
      setIsCategoryModalOpen(false);
      message.success('Thêm danh mục thành công');
    } catch (error) {
      message.error('Lỗi khi thêm danh mục');
    } finally {
      setIsAddingCategory(false);
    }
  };

  const handleDeleteUnit = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    modal.confirm({
      title: <span className="text-error font-bold text-lg">{APP_TEXT.ADMIN_PRODUCT.DELETE_UNIT_CONFIRM_TITLE}</span>,
      icon: <ExclamationCircleFilled className="text-error! text-xl" />,
      content: <span className="text-secondary block mt-2">{APP_TEXT.ADMIN_PRODUCT.DELETE_UNIT_CONFIRM_CONTENT}</span>,
      okText: APP_TEXT.ADMIN_PRODUCT.BTN_AGREE,
      okType: 'danger',
      cancelText: APP_TEXT.ADMIN_PRODUCT.BTN_CANCEL,
      okButtonProps: {
        className: 'bg-error! hover:bg-error/80! border-none! text-on-primary! font-medium rounded-lg px-4'
      },
      cancelButtonProps: {
        className: 'bg-tertiary! hover:bg-tertiary/80! border-none! text-on-primary! font-medium rounded-lg px-4'
      },
      onOk: async () => {
        try {
          await productService.deleteUnit(id);
          setLocalUnits(prev => prev.filter(u => u.id !== id));
          if (formData.unitId === id.toString()) {
            setFormData(prev => ({ ...prev, unitId: '' }));
          }
          message.success(APP_TEXT.ADMIN_PRODUCT.DELETE_UNIT_SUCCESS);
        } catch (error: any) {
          message.error(error.message || APP_TEXT.ADMIN_PRODUCT.DELETE_UNIT_ERROR);
        }
      }
    });
  };

  const handleSubmit = async () => {
    setErrors({});
    const payloadForValidation = {
      ...formData,
      categoryId: formData.categoryId ? Number(formData.categoryId) : 0,
      unitId: formData.unitId ? Number(formData.unitId) : undefined,
      price: formData.price !== null && formData.price !== undefined && formData.price !== '' ? Number(formData.price) : undefined,
      quantity: formData.quantity !== null && formData.quantity !== undefined && formData.quantity !== '' ? Number(formData.quantity) : undefined,
      importPrice: formData.importPrice !== null && formData.importPrice !== undefined && formData.importPrice !== '' ? Number(formData.importPrice) : undefined,
      status: Number(formData.status),
      isNew: !product,
    };

    const validationResult = productSchema.safeParse(payloadForValidation);
    if (!validationResult.success) {
      const newErrors: Record<string, string> = {};
      validationResult.error.issues.forEach(issue => {
        if (issue.path[0] !== undefined) {
          newErrors[String(issue.path[0])] = issue.message;
        }
      });
      setErrors(newErrors);
      message.error('Vui lòng kiểm tra lại các trường bị lỗi');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...payloadForValidation,
        categoryId: payloadForValidation.categoryId,
        unitId: payloadForValidation.unitId || null,
        importPrice: payloadForValidation.importPrice || null,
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
    <>
      <Modal
      title={
        <div className="text-xl font-semibold pb-2 border-b mb-4">
          {product ? APP_TEXT.ADMIN_PRODUCT.MODAL_EDIT_TITLE : APP_TEXT.ADMIN_PRODUCT.MODAL_ADD_TITLE}
        </div>
      }
      open={isOpen}
      onCancel={onClose}
      width="min(800px, 95vw)"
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
          <Input required name="name" value={formData.name} onChange={handleChange} className="h-10 rounded-xl" status={errors.name ? 'error' : undefined} />
          {errors.name && <div className="text-error text-xs mt-1">{errors.name}</div>}
        </div>
        <div className="col-span-1">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_SKU} <span className="text-error">*</span></label>
          <Input name="sku" value={formData.sku} onChange={handleChange} className="h-10 rounded-xl" status={errors.sku ? 'error' : undefined} />
          {errors.sku && <div className="text-error text-xs mt-1">{errors.sku}</div>}
        </div>

        <div className="col-span-1">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_CATEGORY} <span className="text-error">*</span></label>
          <Select
            value={formData.categoryId || undefined}
            onChange={(val) => handleSelectChange('categoryId', val)}
            className="w-full h-10 *:rounded-xl"
            status={errors.categoryId ? 'error' : undefined}
            placeholder={APP_TEXT.ADMIN_PRODUCT.FORM_CATEGORY_PLACEHOLDER}
            popupRender={(menu) => (
              <>
                {menu}
                <Divider style={{ margin: '8px 0' }} />
                <div style={{ padding: '0 8px 4px' }}>
                  <Button className="w-full flex items-center justify-center bg-primary/10 text-primary hover:bg-primary! hover:text-on-primary! transition-colors border-none" icon={<PlusOutlined />} onClick={handleOpenCategoryModal}>
                    {APP_TEXT.ADMIN_PRODUCT.ADD_CATEGORY}
                  </Button>
                </div>
              </>
            )}
            options={localCategories.map(c => {
              const hasChildren = localCategories.some(child => child.parentId === c.id);
              return {
                value: c.id?.toString(),
                label: hasChildren ? `${c.name} ${APP_TEXT.ADMIN_PRODUCT.CATEGORY_HAS_CHILDREN}` : c.name,
                disabled: hasChildren
              };
            })}
          />
          {errors.categoryId && <div className="text-error text-xs mt-1">{errors.categoryId}</div>}
        </div>
        <div className="col-span-1">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_BRAND}</label>
          <Input name="brand" value={formData.brand} onChange={handleChange} className="h-10 rounded-xl" status={errors.brand ? 'error' : undefined} />
          {errors.brand && <div className="text-error text-xs mt-1">{errors.brand}</div>}
        </div>

        <div className="col-span-1">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_PRICE} <span className="text-error">*</span></label>
          <InputNumber
            min={0}
            value={formData.price}
            onChange={(val) => handleSelectChange('price', val)}
            className="w-full h-10 rounded-xl flex items-center"
            status={errors.price ? 'error' : undefined}
          />
          {errors.price && <div className="text-error text-xs mt-1">{errors.price}</div>}
        </div>


        <div className="col-span-1">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_UNIT} <span className="text-error">*</span></label>
          <Select
            value={formData.unitId || undefined}
            onChange={(val) => handleSelectChange('unitId', val)}
            className="w-full h-10 *:rounded-xl"
            status={errors.unitId ? 'error' : undefined}
            placeholder={APP_TEXT.ADMIN_PRODUCT.FORM_UNIT_PLACEHOLDER}
            popupRender={(menu) => (
              <>
                {menu}
                <Divider style={{ margin: '8px 0' }} />
                <Space style={{ padding: '0 8px 4px' }}>
                  <Input
                    placeholder={APP_TEXT.ADMIN_PRODUCT.ADD_UNIT_PLACEHOLDER}
                    value={newUnitName}
                    onChange={(e) => setNewUnitName(e.target.value)}
                    onKeyDown={(e) => e.stopPropagation()}
                  />
                  <Button className="bg-primary! text-on-primary!" type="text" icon={<PlusOutlined />} onClick={handleAddUnit} loading={isAddingUnit}>
                    {APP_TEXT.ADMIN_PRODUCT.BTN_ADD_UNIT}
                  </Button>
                </Space>
              </>
            )}
            optionRender={(option) => (
              <div className="flex justify-between items-center group">
                <span>{option.label}</span>
                {!option.data.isUsed && (
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    size="small"
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => handleDeleteUnit(e, Number(option.value))}
                  />
                )}
              </div>
            )}
            options={localUnits.map(u => ({
              value: u.id?.toString(),
              label: u.name,
              isUsed: u.isUsed
            }))}
          />
          {errors.unitId && <div className="text-error text-xs mt-1">{errors.unitId}</div>}
        </div>

        <div className="col-span-1">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_ORIGIN}</label>
          <Input name="origin" value={formData.origin} onChange={handleChange} className="h-10 rounded-xl" status={errors.origin ? 'error' : undefined} />
          {errors.origin && <div className="text-error text-xs mt-1">{errors.origin}</div>}
        </div>
        <div className="col-span-1">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.TABLE_STATUS}</label>
          <Select
            value={formData.status}
            onChange={(val) => handleSelectChange('status', val)}
            className="w-full h-10 *:rounded-xl"
            status={errors.status ? 'error' : undefined}
            options={[
              { value: 1, label: APP_TEXT.ADMIN_PRODUCT.STATUS_ACTIVE },
              { value: 0, label: APP_TEXT.ADMIN_PRODUCT.STATUS_INACTIVE },
            ]}
          />
          {errors.status && <div className="text-error text-xs mt-1">{errors.status}</div>}
        </div>

        <div className="col-span-1 md:col-span-2">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_IMAGES_LIMIT}</label>
          <MultiImageUploader images={formData.images} onChange={handleImagesChange} maxCount={5} />
        </div>

        <div className="col-span-1 md:col-span-2">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_VIDEO}</label>
          <Input name="videoUrl" placeholder={APP_TEXT.ADMIN_PRODUCT.FORM_VIDEO_PLACEHOLDER} value={formData.videoUrl} onChange={handleChange} className="h-10 rounded-xl" status={errors.videoUrl ? 'error' : undefined} />
          {errors.videoUrl && <div className="text-error text-xs mt-1">{errors.videoUrl}</div>}
        </div>

        <div className="col-span-1 md:col-span-2">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_DESCRIPTION}</label>
          <TextArea name="description" value={formData.description} onChange={handleChange} rows={2} className="rounded-xl pt-2" status={errors.description ? 'error' : undefined} />
          {errors.description && <div className="text-error text-xs mt-1">{errors.description}</div>}
        </div>

        <div className="col-span-1 md:col-span-2">
          <label className="block text-sm font-medium mb-1">{APP_TEXT.ADMIN_PRODUCT.FORM_DETAIL_LABEL}</label>
          <div className={`${errors.detail ? 'border border-error rounded-xl overflow-hidden' : ''}`}>
            <RichTextEditor value={formData.detail} onChange={handleRichTextChange} placeholder={APP_TEXT.ADMIN_PRODUCT.FORM_DETAIL_PLACEHOLDER} />
          </div>
          {errors.detail && <div className="text-error text-xs mt-1">{errors.detail}</div>}
        </div>

        <div className="col-span-1 md:col-span-2 border-t pt-4 mt-2">
          <PriceListManager priceLists={priceLists} onChange={setPriceLists} />
        </div>
      </div>
      </Modal>

      <Modal
        title={<div className="text-xl font-semibold pb-2 border-b mb-4">Thêm danh mục mới</div>}
        open={isCategoryModalOpen}
        onCancel={() => setIsCategoryModalOpen(false)}
        onOk={handleSubmitCategory}
        confirmLoading={isAddingCategory}
        okText="Thêm mới"
        cancelText="Hủy"
        destroyOnHidden
        zIndex={1050}
      >
        <div className="space-y-4 pt-4">
          <div>
            <label className="block text-sm font-medium mb-1">Tên danh mục <span className="text-error">*</span></label>
            <Input 
              value={newCategoryData.name} 
              onChange={(e) => {
                setNewCategoryData(prev => ({ ...prev, name: e.target.value }));
                if (categoryErrors.name) setCategoryErrors(prev => ({ ...prev, name: '' }));
              }}
              placeholder="Nhập tên danh mục..."
              className="h-10 rounded-xl"
              status={categoryErrors.name ? 'error' : undefined}
            />
            {categoryErrors.name && <div className="text-error text-xs mt-1">{categoryErrors.name}</div>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Danh mục cha (Tùy chọn)</label>
            <Select
              value={newCategoryData.parentId || undefined}
              onChange={(val) => setNewCategoryData(prev => ({ ...prev, parentId: val }))}
              className="w-full h-10 *:rounded-xl"
              placeholder="Chọn danh mục cha nếu có"
              allowClear
              options={localCategories.filter(c => !c.parentId).map(c => ({
                value: c.id?.toString(),
                label: c.name
              }))}
              status={categoryErrors.parentId ? 'error' : undefined}
            />
            {categoryErrors.parentId && <div className="text-error text-xs mt-1">{categoryErrors.parentId}</div>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Mô tả danh mục</label>
            <TextArea 
              value={newCategoryData.description} 
              onChange={(e) => {
                setNewCategoryData(prev => ({ ...prev, description: e.target.value }));
                if (categoryErrors.description) setCategoryErrors(prev => ({ ...prev, description: '' }));
              }}
              placeholder="Nhập mô tả danh mục..."
              rows={2}
              className="rounded-xl pt-2"
              status={categoryErrors.description ? 'error' : undefined}
            />
            {categoryErrors.description && <div className="text-error text-xs mt-1">{categoryErrors.description}</div>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Hình ảnh danh mục</label>
            <div className="bg-surface border border-outline-variant/30 rounded-xl p-4 shadow-sm w-max">
              <ImageUploader 
                onUploadSuccess={(url) => setNewCategoryData(prev => ({ ...prev, image: url }))} 
                defaultImage={newCategoryData.image} 
              />
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
