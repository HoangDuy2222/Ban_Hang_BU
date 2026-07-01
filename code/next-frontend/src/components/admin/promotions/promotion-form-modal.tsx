import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, InputNumber, DatePicker, Select, App, Switch, Row, Col } from 'antd';
import { APP_TEXT } from '@/constants/text';
import { Promotion, PromotionRequest } from '@/types/promotion';
import { promotionService } from '@/services/admin/promotion-service';
import dayjs from 'dayjs';
import ImageUploader from '../products/image-uploader';
import { promotionSchema } from '@/schemas/admin';
import { Tag, Calendar } from 'lucide-react';
import { createZodRule } from '@/utils/validation';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  promotion?: Promotion;
  onSuccess: () => void;
}

export default function PromotionFormModal({ isOpen, onClose, promotion, onSuccess }: Props) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<{ label: string; value: number }[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);

  const { message } = App.useApp();

  async function fetchProducts() {
    try {
      setLoadingProducts(true);
      const res = await promotionService.getAvailableProducts(promotion?.idPromotion);
      const options = res.map(p => ({
        label: `[${p.sku || 'N/A'}] ${p.name}`,
        value: p.id
      }));
      setProducts(options);
    } catch (error) {
      console.error(error);
      message.error(APP_TEXT.ADMIN_PROMOTION.FETCH_ERROR);
    } finally {
      setLoadingProducts(false);
    }
  }

  useEffect(() => {
    if (isOpen) {
      fetchProducts();
      if (promotion) {
        setImageUrl(promotion.image);
        form.setFieldsValue({
          name: promotion.name,
          promotionValue: promotion.promotionValue,
          description: promotion.description,
          dates: [
            promotion.startDate ? dayjs(promotion.startDate) : undefined,
            promotion.endDate ? dayjs(promotion.endDate) : undefined,
          ].filter(Boolean),
          status: promotion.status === 1,
          productIds: promotion.productIds || [],
        });
      } else {
        form.resetFields();
        setImageUrl(undefined);
        form.setFieldsValue({ status: true });
      }
    }
  }, [isOpen, promotion, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const requestData: PromotionRequest = {
        name: values.name,
        description: values.description,
        promotionValue: values.promotionValue,
        image: imageUrl,
        status: values.status ? 1 : 0,
        startDate: values.dates?.[0] ? values.dates[0].format('YYYY-MM-DDTHH:mm:ss') : undefined,
        endDate: values.dates?.[1] ? values.dates[1].format('YYYY-MM-DDTHH:mm:ss') : undefined,
        productIds: values.productIds || [],
      };

      if (promotion) {
        await promotionService.updatePromotion(promotion.idPromotion, requestData);
        message.success(APP_TEXT.ADMIN_PROMOTION.UPDATE_SUCCESS);
      } else {
        await promotionService.createPromotion(requestData);
        message.success(APP_TEXT.ADMIN_PROMOTION.CREATE_SUCCESS);
      }

      onSuccess();
      onClose();
    } catch (error: unknown) {
      if (typeof error === 'object' && error !== null && 'errorFields' in error) {
        // Form validation failed, no need to log or throw
        return;
      }
      console.error('Submit error:', error);
      message.error('Có lỗi xảy ra khi lưu khuyến mãi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={promotion ? APP_TEXT.ADMIN_PROMOTION.MODAL_EDIT_TITLE : APP_TEXT.ADMIN_PROMOTION.MODAL_CREATE_TITLE}
      open={isOpen}
      onCancel={onClose}
      onOk={handleSubmit}
      confirmLoading={loading}
      okText={APP_TEXT.ADMIN_PROMOTION.BTN_SAVE}
      cancelText={APP_TEXT.ADMIN_PROMOTION.BTN_CANCEL}
      width="min(850px, 95vw)"
      mask={{ closable: false }}
      keyboard={false}
      style={{ top: 20 }}
      destroyOnHidden={true}
    >
      <Form form={form} layout="vertical" className="mt-4">
        <Row gutter={24}>
          {/* Left Column */}
          <Col span={14}>
            <Row gutter={16}>
              <Col span={16}>
                <Form.Item
                  name="name"
                  label={APP_TEXT.ADMIN_PROMOTION.FORM_NAME}
                  rules={[createZodRule(promotionSchema, form, 'name')]}
                  required
                >
                  <Input prefix={<Tag className="w-4 h-4 text-outline mr-2" />} placeholder={APP_TEXT.ADMIN_PROMOTION.FORM_NAME_PLACEHOLDER} className="h-10 rounded-xl" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item
                  name="promotionValue"
                  label={APP_TEXT.ADMIN_PROMOTION.FORM_VALUE}
                  rules={[createZodRule(promotionSchema, form, 'promotionValue')]}
                  required
                >
                  <InputNumber
                    className="w-full h-10 rounded-xl flex items-center"
                    min={1}
                    max={100}
                    placeholder={APP_TEXT.ADMIN_PROMOTION.FORM_VALUE_PLACEHOLDER}
                    suffix="%"
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              name="dates"
              label={APP_TEXT.ADMIN_PROMOTION.FORM_DATES}
              rules={[createZodRule(promotionSchema, form, 'dates')]}
              required
            >
              <DatePicker.RangePicker
                showTime
                className="w-full h-10 rounded-xl promotion-dates-picker"
                getPopupContainer={(trigger) => trigger.parentNode as HTMLElement}
                onOpenChange={(open) => {
                  if (open) {
                    setTimeout(() => {
                      const container = document.querySelector('.promotion-dates-picker');
                      if (container) {
                        container.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }, 100);
                  }
                }}
              />
            </Form.Item>

            <Form.Item
              name="productIds"
              label={APP_TEXT.ADMIN_PROMOTION.FORM_PRODUCTS}
            >
              <Select
                mode="multiple"
                allowClear
                placeholder={APP_TEXT.ADMIN_PROMOTION.SELECT_PRODUCTS}
                options={products}
                loading={loadingProducts}
                className="min-h-10 *:rounded-xl"
                filterOption={(input, option) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
                getPopupContainer={(trigger) => trigger.parentNode as HTMLElement}
              />
            </Form.Item>

            <Form.Item
              name="description"
              label={APP_TEXT.ADMIN_PROMOTION.FORM_DESCRIPTION}
            >
              <Input.TextArea rows={3} placeholder={APP_TEXT.ADMIN_PROMOTION.FORM_DESCRIPTION_PLACEHOLDER} className="rounded-xl pt-3" />
            </Form.Item>
          </Col>

          {/* Right Column */}
          <Col span={10}>
            <Form.Item label={APP_TEXT.ADMIN_PROMOTION.FORM_IMAGE}>
              <ImageUploader
                defaultImage={promotion?.image}
                onUploadSuccess={(url) => setImageUrl(url)}
              />
            </Form.Item>

            <Form.Item
              name="status"
              label={APP_TEXT.ADMIN_PROMOTION.FORM_STATUS}
              valuePropName="checked"
            >
              <Switch checkedChildren={APP_TEXT.ADMIN_PROMOTION.STATUS_RUNNING} unCheckedChildren={APP_TEXT.ADMIN_PROMOTION.STATUS_PAUSED} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
}
