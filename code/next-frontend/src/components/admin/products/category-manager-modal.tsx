'use client';

import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Input, Select, Popconfirm, App } from 'antd';
import { PlusOutlined, DeleteOutlined, FolderOpenOutlined, SaveOutlined, UndoOutlined } from '@ant-design/icons';
import type { Category } from '@/types/product';
import { APP_TEXT } from '@/constants/text';
import { productService } from '@/services/product-service';
import ImageUploader from './image-uploader';

interface CategoryManagerModalProps {
  open: boolean;
  onClose: () => void;
  onCategoriesUpdated: () => void;
}

export default function CategoryManagerModal({ open, onClose, onCategoriesUpdated }: CategoryManagerModalProps) {
  const { message } = App.useApp();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const data = await productService.getCategories();
      setCategories(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchCategories();
      setEditingId(null);
      setImageUrl(undefined);
      form.resetFields();
    }
  }, [open, form]);

  const handleAddNew = () => {
    setEditingId(null);
    setImageUrl(undefined);
    form.resetFields();
  };

  const handleEdit = (record: Category) => {
    setEditingId(record.id);
    setImageUrl(record.image);
    form.setFieldsValue({
      name: record.name,
      parentId: record.parentId || undefined,
      description: record.description,
    });
  };

  const handleDelete = async (id: number) => {
    try {
      await productService.deleteCategory(id);
      message.success(APP_TEXT.ADMIN_CATEGORY.DELETE_SUCCESS);
      fetchCategories();
      onCategoriesUpdated();
      if (editingId === id) {
        handleAddNew();
      }
    } catch (error: unknown) {
      message.error((error as Error).message || APP_TEXT.ADMIN_CATEGORY.DELETE_ERROR);
    }
  };

  const handleSave = async (values: { name: string; parentId?: number; description?: string }) => {
    setSaving(true);
    try {
      const payload = {
        name: values.name,
        parentId: values.parentId || null,
        description: values.description,
        image: imageUrl,
      };

      if (editingId) {
        await productService.updateCategory(editingId, payload);
        message.success(APP_TEXT.ADMIN_CATEGORY.SAVE_SUCCESS);
      } else {
        await productService.createCategory(payload);
        message.success(APP_TEXT.ADMIN_CATEGORY.SAVE_SUCCESS);
        handleAddNew(); // reset for next addition
      }
      
      fetchCategories();
      onCategoriesUpdated();
    } catch (error: unknown) {
      message.error((error as Error).message || APP_TEXT.ADMIN_CATEGORY.SAVE_ERROR);
    } finally {
      setSaving(false);
    }
  };

  const parentCategories = categories.filter(c => !c.parentId);

  const parentOptions = categories
    .filter(c => !c.parentId && c.id !== editingId)
    .map(c => ({ label: c.name, value: c.id }));

  return (
    <Modal
      title={
        <div className="flex items-center gap-2 text-xl font-bold text-primary pb-3 border-b border-outline-variant/30">
          <FolderOpenOutlined />
          <span>{APP_TEXT.ADMIN_CATEGORY.MODAL_TITLE}</span>
        </div>
      }
      open={open}
      onCancel={onClose}
      footer={null}
      width={1000}
      destroyOnHidden
      centered
      className="modern-modal"
      styles={{ body: { padding: 0 } }}
    >
      <div className="flex flex-col md:flex-row h-[60vh] min-h-[500px]">
        {/* Left Column: Category Tree */}
        <div className="w-full md:w-5/12 border-r border-outline-variant/50 bg-surface flex flex-col h-full rounded-bl-lg">
          <div className="p-4 border-b border-outline-variant/30 flex justify-between items-center bg-surface-container-lowest">
            <h3 className="font-semibold text-on-surface">{APP_TEXT.ADMIN_CATEGORY.HIERARCHY_LIST}</h3>
            <Button type="primary" size="small" icon={<PlusOutlined />} onClick={handleAddNew} className="text-xs">
              {APP_TEXT.ADMIN_CATEGORY.BTN_ADD_NEW}
            </Button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
            {loading && categories.length === 0 ? (
              <div className="flex justify-center items-center h-full text-outline">{APP_TEXT.AUTH.LOADING}</div>
            ) : parentCategories.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-outline-variant gap-2">
                <FolderOpenOutlined className="text-4xl" />
                <p>{APP_TEXT.ADMIN_CATEGORY.EMPTY_CATEGORY}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {parentCategories.map(parent => {
                  const children = categories.filter(c => c.parentId === parent.id);
                  const isParentEditing = editingId === parent.id;
                  
                  return (
                    <div key={parent.id} className="flex flex-col gap-1">
                      {/* Parent Row */}
                      <div 
                        className={`group flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all border ${
                          isParentEditing 
                            ? 'bg-primary/5 border-primary/30 shadow-sm' 
                            : 'bg-surface hover:bg-surface-container border-transparent'
                        }`}
                        onClick={() => handleEdit(parent)}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 overflow-hidden border ${isParentEditing ? 'border-primary/40' : 'border-outline-variant/30 bg-surface-variant'}`}>
                            {parent.image ? (
                              <img src={parent.image} alt={parent.name} className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-on-surface-variant font-bold text-lg">{parent.name.charAt(0)}</span>
                            )}
                          </div>
                          <span className={`font-bold ${isParentEditing ? 'text-primary' : 'text-on-surface'}`}>{parent.name}</span>
                        </div>
                        <div className="transition-opacity">
                          <Popconfirm
                            title={APP_TEXT.ADMIN_CATEGORY.DELETE_CONFIRM_TITLE}
                            description={APP_TEXT.ADMIN_CATEGORY.DELETE_CONFIRM_CONTENT}
                            onConfirm={(e) => { e?.stopPropagation(); handleDelete(parent.id); }}
                            onCancel={(e) => e?.stopPropagation()}
                            okText={APP_TEXT.ADMIN_CATEGORY.BTN_DELETE}
                            cancelText={APP_TEXT.ADMIN_CATEGORY.BTN_CANCEL}
                            okButtonProps={{ danger: true }}
                          >
                            <Button danger type="text" icon={<DeleteOutlined />} onClick={(e) => e.stopPropagation()} />
                          </Popconfirm>
                        </div>
                      </div>
                      
                      {/* Children Rows */}
                      {children.length > 0 && (
                        <div className="ml-7 border-l-2 border-outline-variant/40 pl-3 space-y-1 mt-1">
                          {children.map(child => {
                            const isChildEditing = editingId === child.id;
                            return (
                              <div 
                                key={child.id} 
                                className={`group relative flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all border ${
                                  isChildEditing 
                                    ? 'bg-primary/5 border-primary/30' 
                                    : 'bg-surface hover:bg-surface-container border-transparent'
                                }`}
                                onClick={() => handleEdit(child)}
                              >
                                {/* The 'L' connector line */}
                                <div className="absolute -left-[13px] top-1/2 w-3 h-0.5 bg-outline-variant/40" />
                                
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-md bg-surface-variant flex items-center justify-center shrink-0 overflow-hidden border border-outline-variant/20">
                                    {child.image ? (
                                      <img src={child.image} alt={child.name} className="w-full h-full object-cover" />
                                    ) : (
                                      <span className="text-on-surface-variant text-xs font-bold">{child.name.charAt(0)}</span>
                                    )}
                                  </div>
                                  <span className={`font-medium ${isChildEditing ? 'text-primary' : 'text-on-surface-variant'}`}>{child.name}</span>
                                </div>
                                <div className="transition-opacity">
                                  <Popconfirm
                                    title={APP_TEXT.ADMIN_CATEGORY.DELETE_CONFIRM_TITLE}
                                    description={APP_TEXT.ADMIN_CATEGORY.DELETE_CONFIRM_CONTENT}
                                    onConfirm={(e) => { e?.stopPropagation(); handleDelete(child.id); }}
                                    onCancel={(e) => e?.stopPropagation()}
                                    okText={APP_TEXT.ADMIN_CATEGORY.BTN_DELETE}
                                    cancelText={APP_TEXT.ADMIN_CATEGORY.BTN_CANCEL}
                                    okButtonProps={{ danger: true }}
                                  >
                                    <Button danger type="text" size="small" icon={<DeleteOutlined />} onClick={(e) => e.stopPropagation()} />
                                  </Popconfirm>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Form */}
        <div className="w-full md:w-7/12 bg-surface-container-lowest p-6 flex flex-col h-full rounded-br-lg overflow-y-auto">
          <div className="flex justify-between items-center mb-6 pb-3 border-b border-outline-variant/50">
            <h3 className="text-xl font-bold text-primary">
              {editingId ? APP_TEXT.ADMIN_CATEGORY.MODAL_EDIT_TITLE : APP_TEXT.ADMIN_CATEGORY.MODAL_ADD_TITLE}
            </h3>
            {editingId && (
              <Button type="dashed" icon={<UndoOutlined />} onClick={handleAddNew}>
                {APP_TEXT.ADMIN_CATEGORY.BTN_CANCEL_EDIT}
              </Button>
            )}
          </div>

          <Form
            form={form}
            layout="vertical"
            onFinish={handleSave}
            className="flex-1 flex flex-col"
          >
            <div className="flex-1 space-y-1">
              <Form.Item
                name="name"
                label={<span className="font-medium text-on-surface">{APP_TEXT.ADMIN_CATEGORY.TABLE_NAME}</span>}
                rules={[{ required: true, message: APP_TEXT.ADMIN_CATEGORY.FORM_NAME_PLACEHOLDER }]}
              >
                <Input placeholder={APP_TEXT.ADMIN_CATEGORY.FORM_NAME_PLACEHOLDER} size="large" className="rounded-lg" />
              </Form.Item>

              <Form.Item
                name="parentId"
                label={<span className="font-medium text-on-surface">{APP_TEXT.ADMIN_CATEGORY.TABLE_PARENT}</span>}
              >
                <Select 
                  placeholder={APP_TEXT.ADMIN_CATEGORY.FORM_PARENT_PLACEHOLDER}
                  size="large"
                  allowClear
                  options={parentOptions}
                  className="rounded-lg"
                />
              </Form.Item>

              <Form.Item
                name="description"
                label={<span className="font-medium text-on-surface">{APP_TEXT.ADMIN_CATEGORY.FORM_DESCRIPTION}</span>}
              >
                <Input.TextArea placeholder={APP_TEXT.ADMIN_CATEGORY.FORM_DESCRIPTION} rows={3} size="large" className="rounded-lg" />
              </Form.Item>

              <Form.Item
                label={<span className="font-medium text-on-surface">{APP_TEXT.ADMIN_CATEGORY.FORM_IMAGE}</span>}
              >
                <div className="bg-surface border border-outline-variant/30 rounded-xl p-4 shadow-sm">
                  <ImageUploader 
                    onUploadSuccess={(url) => setImageUrl(url)} 
                    defaultImage={imageUrl} 
                  />
                </div>
              </Form.Item>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-outline-variant/50">
              <Button onClick={onClose} size="large" className="rounded-lg font-medium">
                {APP_TEXT.ADMIN_CATEGORY.BTN_CLOSE}
              </Button>
              <Button type="primary" htmlType="submit" loading={saving} size="large" icon={<SaveOutlined />} className="rounded-lg font-medium shadow-sm">
                {editingId ? APP_TEXT.ADMIN_CATEGORY.BTN_UPDATE : APP_TEXT.ADMIN_CATEGORY.BTN_ADD_NEW}
              </Button>
            </div>
          </Form>
        </div>
      </div>
    </Modal>
  );
}
