'use client';

import React from 'react';
import { Modal, Form, Input, Select, DatePicker, Button, App } from 'antd';
import { User, Mail, Phone, Lock } from 'lucide-react';
import { adminUserService, UserManagementDto } from '@/services/user-service';
import { APP_TEXT } from '@/constants/text';
import { userSchema } from '@/schemas/admin';
import { createZodRule } from '@/utils/validation';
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
      width="min(600px, 95vw)"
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
            rules={[createZodRule(userSchema, form, 'fullName')]}
            required
          >
            <Input prefix={<User className="w-4 h-4 text-outline mr-2" />} placeholder={t.FORM_FULLNAME_PLACEHOLDER} className="h-10 rounded-xl" />
          </Form.Item>

          <Form.Item
            name="dob"
            label={<span className="font-semibold text-on-surface">{t.FORM_DOB}</span>}
          >
            <DatePicker
              className="w-full h-10 rounded-xl"
              placeholder={t.FORM_DOB_PLACEHOLDER}
              format="DD/MM/YYYY"
            />
          </Form.Item>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <Form.Item
            name="phone"
            label={<span className="font-semibold text-on-surface">{t.FORM_PHONE}</span>}
            rules={[createZodRule(userSchema, form, 'phone')]}
            required
          >
            <Input prefix={<Phone className="w-4 h-4 text-outline mr-2" />} placeholder={t.FORM_PHONE_PLACEHOLDER} className="h-10 rounded-xl" />
          </Form.Item>

          <Form.Item
            name="gender"
            label={<span className="font-semibold text-on-surface">{t.FORM_GENDER}</span>}
            rules={[createZodRule(userSchema, form, 'gender')]}
            required
          >
            <Select placeholder={t.FORM_GENDER_PLACEHOLDER} className="h-10 *:rounded-xl">
              <Select.Option value="male">{tAuth.MALE}</Select.Option>
              <Select.Option value="female">{tAuth.FEMALE}</Select.Option>
              <Select.Option value="other">{tAuth.OTHER}</Select.Option>
            </Select>
          </Form.Item>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <Form.Item
            name="email"
            label={<span className="font-semibold text-on-surface">{t.FORM_EMAIL}</span>}
            rules={[createZodRule(userSchema, form, 'email')]}
            required
          >
            <Input prefix={<Mail className="w-4 h-4 text-outline mr-2" />} placeholder={t.FORM_EMAIL_PLACEHOLDER} className="h-10 rounded-xl" disabled={!!editingUser} />
          </Form.Item>

          {!editingUser && (
            <Form.Item
              name="password"
              label={<span className="font-semibold text-on-surface">{t.FORM_PASSWORD}</span>}
              rules={[
                { required: true, message: t.VAL_PASS_REQ }, 
                {
                  validator: async (_, value) => {
                    if (!value) return Promise.resolve();
                    const result = userSchema.safeParse({ ...form.getFieldsValue(), password: value });
                    if (!result.success) {
                      const error = result.error.issues.find(issue => issue.path[0] === 'password');
                      if (error) return Promise.reject(new Error(error.message));
                    }
                    return Promise.resolve();
                  }
                }
              ]}
            >
              <Input.Password prefix={<Lock className="w-4 h-4 text-outline mr-2" />} placeholder={t.FORM_PASSWORD_PLACEHOLDER} className="h-10 rounded-xl" />
            </Form.Item>
          )}
        </div>

        <Form.Item
          name="role"
          label={<span className="font-semibold text-on-surface">{t.FORM_ROLE}</span>}
          rules={[
            { required: true, message: t.VAL_ROLE_REQ },
            {
              validator: async (_, value) => {
                if (!value) return Promise.resolve();
                const result = userSchema.safeParse({ ...form.getFieldsValue(), role: value });
                if (!result.success) {
                  const error = result.error.issues.find(issue => issue.path[0] === 'role');
                  if (error) return Promise.reject(new Error(error.message));
                }
                return Promise.resolve();
              }
            }
          ]}
        >
          <Select placeholder={t.FORM_ROLE_PLACEHOLDER} className="h-10 *:rounded-xl">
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
