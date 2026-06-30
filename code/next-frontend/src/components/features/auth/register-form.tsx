'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Form, Input, Button, Card, Typography, Flex, Radio, DatePicker, message, Row, Col } from 'antd';
import { User, Phone, Mail, Lock, CheckCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { APP_TEXT } from '@/constants/text';
import { AuthHeader } from './auth-header';
//import { SocialLogin } from './social-login';

import { authService } from '@/services/auth-service';
import { RegisterFormData, registerSchema } from '@/schemas/auth';
import { createZodRule } from '@/utils/validation';
import dayjs from 'dayjs';

const { Text } = Typography;

export const RegisterForm: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();
  const [messageApi, contextHolder] = message.useMessage();

  const onFinish = async (values: RegisterFormData) => {
    setLoading(true);
    try {
      await authService.register(values);
      messageApi.success(APP_TEXT.AUTH.REGISTER_SUCCESS);

      // Chuyển hướng sang trang đăng nhập sau 2 giây
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    } catch (error) {
      console.error('Register error:', error);
      messageApi.error(APP_TEXT.AUTH.REGISTER_ERROR);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {contextHolder}
      <Card
        variant="borderless"
        className="w-full max-w-[640px] shadow-high rounded-lg border border-outline-variant/30 bg-surface-container-lowest"
        styles={{ body: { padding: '32px' } }}
      >
        <AuthHeader title={APP_TEXT.AUTH.CREATE_ACCOUNT} />
        <Text type="secondary" className="block mb-6 -mt-6">
          {APP_TEXT.AUTH.CREATE_ACCOUNT_DESC}
        </Text>

        <Form
          form={form}
          layout="vertical"
          size="large"
          onFinish={onFinish}
          autoComplete="off"
          requiredMark={false}
          initialValues={{ gender: 'male' }}
        >
          <Form.Item
            label={<Text strong className="text-xs uppercase tracking-wider">{APP_TEXT.AUTH.FULL_NAME}</Text>}
            name="fullName"
            rules={[createZodRule(registerSchema, form, 'fullName')]}
            required
            className="mb-4"
          >
            <Input prefix={<User className="w-4 h-4 text-outline mr-2" />} placeholder={APP_TEXT.AUTH.FULL_NAME_PLACEHOLDER} className="h-11 rounded-xl" />
          </Form.Item>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                label={<Text strong className="text-xs uppercase tracking-wider">{APP_TEXT.AUTH.GENDER}</Text>}
                name="gender"
                className="mb-4"
              >
                <Radio.Group >
                  <Radio value="male">{APP_TEXT.AUTH.MALE}</Radio>
                  <Radio value="female">{APP_TEXT.AUTH.FEMALE}</Radio>
                  <Radio value="other">{APP_TEXT.AUTH.OTHER}</Radio>
                </Radio.Group>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<Text strong className="text-xs uppercase tracking-wider">{APP_TEXT.AUTH.DOB}</Text>}
                name="dob"
                rules={[createZodRule(registerSchema, form, 'dob')]}
                required
                className="mb-4"
              >
                <DatePicker
                  className="w-full h-11 rounded-xl"
                  placeholder="dd/mm/yyyy"
                  format="DD/MM/YYYY"
                  disabledDate={(current) => current && current > dayjs().endOf('day')}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label={<Text strong className="text-xs uppercase tracking-wider">{APP_TEXT.AUTH.PHONE}</Text>}
            name="phone"
            rules={[createZodRule(registerSchema, form, 'phone')]}
            required
            className="mb-4"
          >
            <Input prefix={<Phone className="w-4 h-4 text-secondary-container mr-2" />} placeholder={APP_TEXT.AUTH.PHONE_PLACEHOLDER} className="h-11 rounded-xl" />
          </Form.Item>

          <Form.Item
            label={<Text strong className="text-xs uppercase tracking-wider">{APP_TEXT.AUTH.EMAIL}</Text>}
            name="email"
            rules={[createZodRule(registerSchema, form, 'email')]}
            required
            className="mb-4"
          >
            <Input prefix={<Mail className="w-4 h-4 text-secondary-container mr-2" />} placeholder={APP_TEXT.AUTH.EMAIL_LABEL} className="h-11 rounded-xl" autoComplete="email" />
          </Form.Item>

          <Form.Item
            label={<Text strong className="text-xs uppercase tracking-wider">{APP_TEXT.AUTH.PASSWORD}</Text>}
            name="password"
            rules={[createZodRule(registerSchema, form, 'password')]}
            required
            className="mb-4"
          >
            <Input.Password prefix={<Lock className="w-4 h-4 text-secondary-container mr-2" />} placeholder={APP_TEXT.AUTH.PASSWORD_STRENGTH_MSG} className="h-11 rounded-xl " />
          </Form.Item>

          <Form.Item
            label={<Text strong className="text-xs uppercase tracking-wider">{APP_TEXT.AUTH.CONFIRM_PASSWORD}</Text>}
            name="confirmPassword"
            dependencies={['password']}
            rules={[createZodRule(registerSchema, form, 'confirmPassword')]}
            required
            className="mb-6"
          >
            <Input.Password prefix={<CheckCircle className="w-4 h-4 text-secondary-container mr-2" />} placeholder={APP_TEXT.AUTH.CONFIRM_PASSWORD_PLACEHOLDER} className="h-11 rounded-xl" />
          </Form.Item>

          <Form.Item className="mb-0">
            <Button
              type="primary"
              htmlType="submit"
              className="w-full h-12 rounded-xl font-bold text-base shadow-md hover:shadow-lg transition-all !bg-primary hover:!bg-primary-container !text-white border-none"
              loading={loading}
              block
            >
              {APP_TEXT.AUTH.REGISTER.toUpperCase()}
            </Button>
          </Form.Item>
        </Form>

        <Flex justify="center" className="mt-8 text-center px-4">
          <Text type="secondary" className="text-[11px] leading-relaxed">
            {APP_TEXT.AUTH.AGREEMENT}
          </Text>
        </Flex>

        <Flex justify="center" className="mt-8">
          <Text type="secondary" className="text-sm">
            {APP_TEXT.AUTH.HAVE_ACCOUNT}{' '}
            <Link href="/login">
              <Text strong className="text-secondary-container! hover:underline ml-1 cursor-pointer">
                {APP_TEXT.AUTH.LOGIN_NOW}
              </Text>
            </Link>
          </Text>
        </Flex>
      </Card>
    </>
  );
};
