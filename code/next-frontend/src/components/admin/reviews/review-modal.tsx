import React, { useEffect } from 'react';
import { Modal, Form, Input, App, Descriptions, Rate, Tag } from 'antd';
import { APP_TEXT } from '@/constants/text';
import { reviewSchema } from '@/schemas/review';
import { createZodRule } from '@/utils/validation';
import { ReviewDTO, adminReviewService } from '@/services/admin/review-service';

interface ReviewModalProps {
  open: boolean;
  review: ReviewDTO | null;
  onCancel: () => void;
  onSuccess: () => void;
}

export default function ReviewModal({ open, review, onCancel, onSuccess }: ReviewModalProps) {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const t = APP_TEXT.ADMIN_REVIEW;

  useEffect(() => {
    if (open) {
      if (review) {
        form.setFieldsValue({
          adminResponse: review.adminResponse || ''
        });
      } else {
        form.resetFields();
      }
    }
  }, [open, review, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (!review?.idReview) return;

      await adminReviewService.respondToReview(review.idReview, {
        adminResponse: values.adminResponse
      });
      message.success(t.RESPONSE_SUCCESS);
      onSuccess();
    } catch (error: unknown) {
      const err = error as Error;
      message.error(err.message || APP_TEXT.ADMIN_REVIEW.RESPONSE_ERROR);
    }
  };

  const getStatusTag = (status?: number) => {
    switch (status) {
      case 1: return <Tag color="magenta">{t.STATUS_UNRESPONDED}</Tag>;
      case 2: return <Tag color="green">{t.STATUS_RESPONDED}</Tag>;
      case 3: return <Tag color="cyan">{t.STATUS_EDITED}</Tag>;
      default: return null;
    }
  };

  return (
    <Modal
      title={
        <div className="text-lg font-extrabold text-on-surface">
          {t.MODAL_TITLE}
        </div>
      }
      open={open}
      onCancel={onCancel}
      onOk={handleSubmit}
      okText={t.BTN_SUBMIT_RESPONSE}
      cancelText={APP_TEXT.ADMIN_PRODUCT.BTN_CANCEL}
      width="min(700px, 95vw)"
      okButtonProps={{
        className: 'bg-primary text-on-primary font-semibold rounded-lg',
      }}
      cancelButtonProps={{
        className: 'rounded-lg font-medium hover:text-primary hover:border-primary',
      }}
      className="custom-modal"
    >
      {review && (
        <div className="space-y-6 mt-4">
          <Descriptions bordered column={1} size="small" styles={{ label: { width: '180px', fontWeight: 'bold' } }}>
            <Descriptions.Item label={t.TABLE_PRODUCT}>
              <div className="flex items-center gap-3">
                {review.productImage && (
                  <img src={review.productImage} alt={review.productName} className="w-12 h-12 object-cover rounded-md border" />
                )}
                <div>
                  <div className="font-semibold text-primary">{review.productName}</div>
                  <div className="text-xs text-on-surface-variant">SKU: {review.productSku}</div>
                </div>
              </div>
            </Descriptions.Item>
            <Descriptions.Item label={t.TABLE_USER}>{review.authorName}</Descriptions.Item>
            <Descriptions.Item label={t.TABLE_STAR}>
              <Rate disabled defaultValue={review.star} className="text-sm" />
            </Descriptions.Item>
            <Descriptions.Item label={t.TABLE_STATUS}>
              {getStatusTag(review.status)}
            </Descriptions.Item>
            <Descriptions.Item label={t.TABLE_DATE}>
              {new Date(review.createdDate).toLocaleString('vi-VN')}
            </Descriptions.Item>
            <Descriptions.Item label={t.USER_COMMENT}>
              <div className="italic text-on-surface p-2 bg-surface-container-lowest rounded border border-outline-variant">
                &quot;{review.comment}&quot;
              </div>
            </Descriptions.Item>
          </Descriptions>

          <div className="border-t pt-4">
            <h3 className="font-bold mb-2 text-on-surface">{t.ADMIN_RESPONSE}</h3>
            <Form form={form} layout="vertical">
              <Form.Item
                name="adminResponse"
                rules={[createZodRule(reviewSchema, form, 'adminResponse')]}
              >
                <Input.TextArea
                  rows={4}
                  placeholder={t.FORM_RESPONSE_PLACEHOLDER}
                  className="rounded-xl border-outline-variant hover:border-primary focus:border-primary"
                />
              </Form.Item>
            </Form>
          </div>
        </div>
      )}
    </Modal>
  );
}
