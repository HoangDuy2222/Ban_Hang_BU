'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Form, Input, Button, message, Card, Typography, Flex } from 'antd';
import { Eye, EyeOff, Lock, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { APP_TEXT } from '@/constants/text';
import { loginSchema } from '@/schemas/auth';
import { createZodRule } from '@/utils/validation';
import { authService } from '@/services/auth-service';
import { AuthHeader } from './auth-header';
// import { SocialLogin } from './social-login';
//import Email from 'next-auth/providers/email';

const { Text } = Typography;

export const LoginForm: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();
  const [messageApi, contextHolder] = message.useMessage();

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const response = await authService.login(values);
      messageApi.success(`${APP_TEXT.AUTH.HELLO} ${response.user.fullName}!`);

      // Chuyển hướng sau khi đăng nhập thành công
      if (response.user.role === 'admin' || response.user.role === 'staff') {
        router.push('/admin/products');
      } else {
        router.push('/');
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || APP_TEXT.AUTH.LOGIN_NULL;
      messageApi.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {contextHolder}
      <Card
        variant="borderless"
        className="w-full max-w-[480px] shadow-high rounded-lg border border-outline-variant/30 bg-surface-container-lowest"
        styles={{ body: { padding: '32px' } }}
      >
        <AuthHeader title={APP_TEXT.AUTH.LOGIN} />

        <Form
          form={form}
          layout="vertical"
          size="large"
          onFinish={onFinish}
          autoComplete="off"
          requiredMark={false}
        >
          <Form.Item
            name="email"
            rules={[createZodRule(loginSchema, form, 'email')]}
            required
            className="mb-4"
          >
            <Input
              prefix={<User className="w-4 h-4 text-secondary-container mr-2" />}
              placeholder={APP_TEXT.AUTH.EMAIL}
              className="h-10"
              autoComplete="username"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[createZodRule(loginSchema, form, 'password')]}
            required
            className="mb-1"
          >
            <Input.Password
              prefix={<Lock className="w-4 h-4 text-secondary-container! mr-2" />}
              placeholder={APP_TEXT.AUTH.PASSWORD}
              className="h-10"
              autoComplete="current-password"
              iconRender={(visible) => (visible ? <Eye className="w-4 h-4 text-secondary-container!" /> : <EyeOff className="w-4 h-4 text-secondary-container!" />)}
            />
          </Form.Item>

          <Flex justify="start" className="!mb-6">
            <Link href="/forgot-password">
              <Text className="text-left !text-primary hover:text-primary-container font-medium cursor-pointer text-sm">
                {APP_TEXT.AUTH.FORGOT_PASSWORD}
              </Text>

            </Link>
          </Flex>

          <Form.Item className="mb-0">
            <Button
              type="primary"
              htmlType="submit"
              className="w-full h-10 font-bold !bg-primary hover:!bg-primary-container !text-white border-none"
              loading={loading}
              block
            >
              {APP_TEXT.AUTH.LOGIN.toUpperCase()}
            </Button>
          </Form.Item>
        </Form>

        {/* <SocialLogin /> */}

        <Flex justify="center" className="mt-8!">
          <Text type="secondary" className="text-sm">
            {APP_TEXT.AUTH.NEW_TO_PHARMAFLOW}{' '}
            <Link href="/register">
              <Text strong className="!text-secondary-container hover:underline ml-1 cursor-pointer">
                {APP_TEXT.AUTH.REGISTER}
              </Text>
            </Link>
          </Text>
        </Flex>
      </Card>
    </>
  );
};
