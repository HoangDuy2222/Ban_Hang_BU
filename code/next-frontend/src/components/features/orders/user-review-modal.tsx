'use client';

import React, { useEffect } from 'react';
import { Modal, Form, Input, App, Rate, Button } from 'antd';
import { APP_TEXT } from '@/constants/text';
import { userReviewSchema } from '@/schemas/review';
import { createZodRule } from '@/utils/validation';
import { userReviewService, CreateReviewRequestDTO } from '@/services/user/review.service';
import { ReviewDTO } from '@/services/admin/review-service';

interface UserReviewModalProps {
  open: boolean;
  orderDetailId: number | null;
  existingReview: ReviewDTO | null;
  productName: string;
  onCancel: () => void;
  onSuccess: () => void;
}

export default function UserReviewModal({
  open,
  orderDetailId,
  existingReview,
  productName,
  onCancel,
  onSuccess
}: UserReviewModalProps) {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const t = APP_TEXT.USER_REVIEW;

  useEffect(() => {
    if (open) {
      if (existingReview) {
        form.setFieldsValue({
          star: existingReview.star,
          comment: existingReview.comment
        });
      } else {
        form.resetFields();
        form.setFieldsValue({ star: 5 }); // Default 5 stars
      }
    }
  }, [open, existingReview, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      const payload: CreateReviewRequestDTO = {
        idOrderDetail: orderDetailId!,
        star: values.star,
        comment: values.comment
      };

      if (existingReview?.idReview) {
        await userReviewService.updateReview(existingReview.idReview, payload);
      } else {
        await userReviewService.createReview(payload);
      }

      message.success(t.SUBMIT_SUCCESS);
      onSuccess();
    } catch (error: unknown) {
      const err = error as Error;
      message.error(err.message || t.SUBMIT_ERROR);
    }
  };

  return (
    <Modal
      title={
        <div className="text-lg font-extrabold text-on-surface">
          {existingReview ? t.MODAL_TITLE_EDIT : t.MODAL_TITLE_CREATE}
        </div>
      }
      open={open}
      onCancel={onCancel}
      footer={[
        <Button key="cancel" onClick={onCancel} className="rounded-lg font-medium hover:text-primary hover:border-primary">
          {t.BTN_CANCEL}
        </Button>,
        <Button key="submit" type="primary" onClick={handleSubmit} className="bg-primary text-on-primary font-semibold rounded-lg">
          {t.BTN_SUBMIT}
        </Button>,
      ]}
      width={600}
      className="custom-modal"
    >
      <div className="space-y-6 mt-4">
        <div className="p-4 bg-surface-container-lowest rounded-xl border border-outline-variant font-medium text-on-surface text-center shadow-sm">
          {productName}
        </div>

        <Form form={form} layout="vertical">
          <Form.Item
            name="star"
            label={<span className="font-bold">{t.FORM_STAR}</span>}
            required
            rules={[createZodRule(userReviewSchema, form, 'star')]}
            className="text-center"
          >
            <Rate className="text-2xl" />
          </Form.Item>

          <Form.Item
            name="comment"
            label={<span className="font-bold">{t.FORM_COMMENT}</span>}
            required
            rules={[createZodRule(userReviewSchema, form, 'comment')]}
          >
            <Input.TextArea
              rows={4}
              placeholder={t.FORM_COMMENT_PLACEHOLDER}
              className="rounded-xl border-outline-variant hover:border-primary focus:border-primary"
            />
          </Form.Item>
        </Form>
      </div>
    </Modal>
  );
}
