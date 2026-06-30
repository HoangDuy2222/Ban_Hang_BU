'use client';

import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { Lock, ArrowRight } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { APP_TEXT } from '@/constants/text';
import { createZodRule } from '@/utils/validation';

import { authService } from '@/services/auth-service';
import { ResetPasswordFormData, resetPasswordSchema } from '@/schemas/auth';

const { Text, Title } = Typography;

export const ResetPasswordForm: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const [messageApi, contextHolder] = message.useMessage();

  useEffect(() => {
    if (!token) {
      messageApi.error(APP_TEXT.AUTH.INVALID_TOKEN);
      router.push('/login');
      return;
    }

    // Validate token
    const validateToken = async () => {
      try {
        await authService.validateResetToken(token);
      } catch (error: any) {
        const errorMsg = error.response?.data?.message || APP_TEXT.AUTH.INVALID_TOKEN;
        messageApi.error(errorMsg);
        router.push('/login');
      }
    };

    validateToken();
  }, [token, router, messageApi]);

  const onFinish = async (values: Omit<ResetPasswordFormData, 'token'>) => {
    if (!token) return;

    setLoading(true);
    try {
      const resetData: ResetPasswordFormData = {
        token: token,
        password: values.password,
        confirmPassword: values.confirmPassword,
      };

      await authService.resetPassword(resetData);
      messageApi.success(APP_TEXT.AUTH.RESET_PASSWORD_SUCCESS);

      setTimeout(() => {
        router.push('/login');
      }, 2000);
    } catch (error: any) {
      console.error('Reset password error:', error);
      const errorMsg = error.response?.data?.message || APP_TEXT.AUTH.RESET_PASSWORD_ERROR;
      messageApi.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-[560px]">
      {contextHolder}
      <Card
        variant="borderless"
        className="w-full shadow-high rounded-lg border border-outline-variant/30 text-center"
        styles={{ body: { padding: '48px' } }}
      >
        <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
          <Lock size={32} />
        </div>

        <Title level={3} className="!mb-4 !font-bold">
          {APP_TEXT.AUTH.RESET_PASSWORD}
        </Title>
        <Text type="secondary" className="block mb-10 mx-auto text-center text-sm">
          {APP_TEXT.AUTH.RESET_PASSWORD_DESC}
        </Text>

        <Form
          form={form}
          layout="vertical"
          size="large"
          onFinish={onFinish}
          autoComplete="off"
          requiredMark={false}
        >
          <Form.Item
            label={<Text strong className="text-xs uppercase tracking-wider">{APP_TEXT.AUTH.PASSWORD}</Text>}
            name="password"
            rules={[createZodRule(resetPasswordSchema, form, 'password')]}
            required
            className="mb-4 text-left"
          >
            <Input.Password prefix={<Lock className="w-4 h-4 text-secondary-container mr-2" />} placeholder={APP_TEXT.AUTH.PASSWORD_STRENGTH_MSG} className="h-12 rounded-xl" />
          </Form.Item>

          <Form.Item
            label={<Text strong className="text-xs uppercase tracking-wider">{APP_TEXT.AUTH.CONFIRM_PASSWORD}</Text>}
            name="confirmPassword"
            dependencies={['password']}
            rules={[createZodRule(resetPasswordSchema, form, 'confirmPassword')]}
            required
            className="mb-8 text-left"
          >
            <Input.Password prefix={<Lock className="w-4 h-4 text-secondary-container mr-2" />} placeholder={APP_TEXT.AUTH.CONFIRM_PASSWORD_PLACEHOLDER} className="h-12 rounded-xl" />
          </Form.Item>

          <Form.Item className="mb-0">
            <Button
              type="primary"
              htmlType="submit"
              className="w-full h-12 rounded-xl font-bold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all"
              loading={loading}
              block
            >
              {APP_TEXT.AUTH.UPDATE_PASSWORD}
              <ArrowRight size={18} />
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};
