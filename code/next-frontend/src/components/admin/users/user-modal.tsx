'use client';

import React from 'react';
import { Modal, Form, Input, Select, DatePicker, Button, App } from 'antd';
import { adminUserService, UserManagementDto } from '@/services/user-service';
import { APP_TEXT } from '@/constants/text';
import dayjs from 'dayjs';

import type { Dayjs } from 'dayjs';

interface UserModalProps {
  open: boolean;
  editingUser: UserManagementDto | null;
  onCancel: () => void;
  onSuccess: () => void;
}

interface UserFormValues {
  username?: string;
  email?: string;
  fullName?: string;
  phone?: string;
  dob?: Dayjs;
  gender?: string;
  role?: string;
  password?: string;
}

export default function UserModal({ open, editingUser, onCancel, onSuccess }: UserModalProps) {
  const [form] = Form.useForm();
  const [loading, setLoading] = React.useState(false);
  const { message } = App.useApp();

  const t = APP_TEXT.ADMIN_USERS;
  const tAuth = APP_TEXT.AUTH;

  React.useEffect(() => {
    if (open && editingUser) {
      form.setFieldsValue({
        fullName: editingUser.fullName,
        email: editingUser.email,
        phone: editingUser.phone,
        dob: editingUser.dob ? dayjs(editingUser.dob) : undefined,
        gender: editingUser.gender,
        role: editingUser.role === 'admin' ? 'admin' : (editingUser.role === 'customer' ? 'user' : 'staff')
      });
    } else if (open && !editingUser) {
      form.resetFields();
    }
  }, [open, editingUser, form]);

  const onFinish = async (values: UserFormValues) => {
    try {
      setLoading(true);
      const payload = {
        ...values,
        dob: values.dob ? values.dob.format('YYYY-MM-DD') : undefined,
      };

      if (editingUser) {
        await adminUserService.updateUser(editingUser.id, payload);
        message.success(t.UPDATE_SUCCESS);
      } else {
        await adminUserService.createUser(payload);
        message.success(t.CREATE_SUCCESS);
      }
      form.resetFields();
      onSuccess();
    } catch (error: unknown) {
      const err = error as Error;
      message.error(err.message || t.CREATE_ERROR);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={<h2 className="text-xl font-bold text-on-surface">{editingUser ? t.MODAL_EDIT_TITLE : t.MODAL_ADD_TITLE}</h2>}
      open={open}
      onCancel={() => {
        onCancel();
      }}
      footer={null}
      destroyOnHidden
      width={600}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        className="mt-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <Form.Item
            name="fullName"
            label={<span className="font-semibold text-on-surface">{t.FORM_FULLNAME}</span>}
            rules={[{ required: true, message: t.VAL_FULLNAME_REQ }]}
          >
            <Input placeholder={t.FORM_FULLNAME_PLACEHOLDER} className="rounded-lg hover:border-primary focus:border-primary" />
          </Form.Item>

          <Form.Item
            name="dob"
            label={<span className="font-semibold text-on-surface">{t.FORM_DOB}</span>}
          >
            <DatePicker
              className="w-full rounded-lg hover:border-primary focus:border-primary"
              placeholder={t.FORM_DOB_PLACEHOLDER}
              format="DD/MM/YYYY"
            />
          </Form.Item>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <Form.Item
            name="phone"
            label={<span className="font-semibold text-on-surface">{t.FORM_PHONE}</span>}
            rules={[{ required: true, message: t.VAL_PHONE_REQ }]}
          >
            <Input placeholder={t.FORM_PHONE_PLACEHOLDER} className="rounded-lg hover:border-primary focus:border-primary" />
          </Form.Item>

          <Form.Item
            name="gender"
            label={<span className="font-semibold text-on-surface">{t.FORM_GENDER}</span>}
            rules={[{ required: true, message: t.VAL_GENDER_REQ }]}
          >
            <Select placeholder={t.FORM_GENDER_PLACEHOLDER}>
              <Select.Option value="Nam">{tAuth.MALE}</Select.Option>
              <Select.Option value="Nữ">{tAuth.FEMALE}</Select.Option>
              <Select.Option value="Khác">{tAuth.OTHER}</Select.Option>
            </Select>
          </Form.Item>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <Form.Item
            name="email"
            label={<span className="font-semibold text-on-surface">{t.FORM_EMAIL}</span>}
            rules={[
              { required: true, message: t.VAL_EMAIL_REQ },
              { type: 'email', message: t.VAL_EMAIL_INV }
            ]}
          >
            <Input placeholder={t.FORM_EMAIL_PLACEHOLDER} className="rounded-lg hover:border-primary focus:border-primary" disabled={!!editingUser} />
          </Form.Item>

          {!editingUser && (
            <Form.Item
              name="password"
              label={<span className="font-semibold text-on-surface">{t.FORM_PASSWORD}</span>}
              rules={[{ required: true, message: t.VAL_PASS_REQ }, { min: 8, message: t.VAL_PASS_MIN }]}
            >
              <Input.Password placeholder={t.FORM_PASSWORD_PLACEHOLDER} className="rounded-lg hover:border-primary focus:border-primary" />
            </Form.Item>
          )}
        </div>

        <Form.Item
          name="role"
          label={<span className="font-semibold text-on-surface">{t.FORM_ROLE}</span>}
          rules={[{ required: true, message: t.VAL_ROLE_REQ }]}
        >
          <Select placeholder={t.FORM_ROLE_PLACEHOLDER}>
            <Select.Option value="staff">{t.ROLE_OPTION_STAFF}</Select.Option>
            <Select.Option value="user">{t.ROLE_OPTION_USER}</Select.Option>
          </Select>
        </Form.Item>

        <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant mt-2">
          <Button onClick={onCancel} className="font-semibold">
            {APP_TEXT.ADMIN_PRODUCT.BTN_CANCEL}
          </Button>
          <Button type="primary" htmlType="submit" loading={loading} className="font-semibold shadow-sm">
            {editingUser ? t.BTN_UPDATE : t.BTN_ADD}
          </Button>
        </div>
      </Form>
    </Modal>
  );
}
