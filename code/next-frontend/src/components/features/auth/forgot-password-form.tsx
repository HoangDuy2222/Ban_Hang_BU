'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Form, Input, Button, Card, Typography, Flex, message } from 'antd';
import { Mail, ArrowRight, ArrowLeft, ShieldCheck, Headphones } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { APP_TEXT } from '@/constants/text';

import { authService } from '@/services/auth-service';
import { forgotPasswordSchema } from '@/schemas/auth';
import { createZodRule } from '@/utils/validation';

const { Text, Title } = Typography;

export const ForgotPasswordForm: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();
  const [messageApi, contextHolder] = message.useMessage();

  const onFinish = async (values: { email: string }) => {
    setLoading(true);
    try {
      await authService.forgotPassword(values.email);
      messageApi.success(APP_TEXT.AUTH.FORGOT_PASSWORD_SUCCESS);
    } catch (error: unknown) {
      const err = error as Record<string, unknown> & { response?: { data?: { message?: string } }, message?: string };
      console.warn('Forgot password error:', err.message || err);
      const errorMsg = err.response?.data?.message || APP_TEXT.AUTH.FORGOT_PASSWORD_ERROR;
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
        className="w-full shadow-high rounded-lg border border-outline-variant/30 text-center "
        styles={{ body: { padding: '48px' } }}
      >
        <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldCheck size={32} />
        </div>

        <Title level={3} className="!mb-4 !font-bold text-primary!">
          {APP_TEXT.AUTH.FORGOT_PASSWORD}
        </Title>
        <Text type="secondary" className="block mb-10 mx-auto text-center text-sm">
          {APP_TEXT.AUTH.FORGOT_PASSWORD_DESC}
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
            label={<Text strong className="text-xs uppercase tracking-wider">{APP_TEXT.AUTH.EMAIL_PHONE_LABEL}</Text>}
            name="email"
            rules={[createZodRule(forgotPasswordSchema, form, 'email')]}
            className="mb-8"
          >
            <Input
              prefix={<Mail className="w-4 h-4 text-secondary-container mr-2" />}
              placeholder={APP_TEXT.AUTH.EMAIL_PHONE_PLACEHOLDER}
              className="h-12 rounded-xl"
              autoComplete="email"
            />
          </Form.Item>

          <Form.Item className="mb-8">
            <Button
              type="primary"
              htmlType="submit"
              className="w-full h-12 rounded-xl font-bold flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all"
              loading={loading}
              block
            >
              {APP_TEXT.AUTH.NEXT_STEP}
              <ArrowRight size={18} />
            </Button>
          </Form.Item>
        </Form>

        <Link href="/login" className="flex items-center justify-center gap-2 text-secondary-container! hover:text-secondary! transition-colors font-medium">
          <ArrowLeft size={16} />
          {APP_TEXT.AUTH.BACK_TO_LOGIN}
        </Link>
      </Card>

      {/* Support Info */}
      <Flex gap={24} className="w-full">
        <Card className="flex-1 shadow-sm border-outline-variant/20 rounded-lg">
          <Flex gap={12} align="center">
            <div className="text-primary"><ShieldCheck size={20} /></div>
            <div>
              <Text strong className="block text-sm">{APP_TEXT.AUTH.HIGH_SECURITY}</Text>
              <Text type="secondary" className="text-xs">{APP_TEXT.AUTH.HIGH_SECURITY_DESC}</Text>
            </div>
          </Flex>
        </Card>
        <Card className="flex-1 shadow-sm border-outline-variant/20 rounded-lg">
          <Flex gap={12} align="center">
            <div className="text-primary"><Headphones size={20} /></div>
            <div>
              <Text strong className="block text-sm">{APP_TEXT.AUTH.SUPPORT_247}</Text>
              <Text type="secondary" className="text-xs">{APP_TEXT.AUTH.SUPPORT_247_DESC}</Text>
            </div>
          </Flex>
        </Card>
      </Flex>
    </div>
  );
};
