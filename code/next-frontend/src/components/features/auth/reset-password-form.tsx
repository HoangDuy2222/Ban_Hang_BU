'use client';

import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Card, Typography, message } from 'antd';
import { Lock, ArrowRight } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { APP_TEXT } from '@/constants/text';

import { authService } from '@/services/auth-service';
import { ResetPasswordFormData } from '@/schemas/auth';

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
    }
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
    } catch (error) {
      console.error('Reset password error:', error);
      messageApi.error(APP_TEXT.AUTH.RESET_PASSWORD_ERROR);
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
            rules={[
              { required: true, message: APP_TEXT.AUTH.PASSWORD_REQUIRED },
              { 
                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=.])[A-Za-z\d@$!%*?&#^()_\-+=.]{8,}$/, 
                message: APP_TEXT.AUTH.PASSWORD_STRENGTH_MSG 
              }
            ]}
            className="mb-4 text-left"
          >
            <Input.Password placeholder={APP_TEXT.AUTH.PASSWORD_STRENGTH_MSG} className="h-10" />
          </Form.Item>

          <Form.Item 
            label={<Text strong className="text-xs uppercase tracking-wider">{APP_TEXT.AUTH.CONFIRM_PASSWORD}</Text>}
            name="confirmPassword"
            dependencies={['password']}
            rules={[
              { required: true, message: APP_TEXT.AUTH.CONFIRM_PASSWORD_REQUIRED },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error(APP_TEXT.AUTH.PASSWORD_MISMATCH));
                },
              }),
            ]}
            className="mb-8 text-left"
          >
            <Input.Password placeholder={APP_TEXT.AUTH.CONFIRM_PASSWORD_PLACEHOLDER} className="h-10" />
          </Form.Item>

          <Form.Item className="mb-0">
            <Button 
              type="primary" 
              htmlType="submit" 
              className="w-full h-12 font-bold flex items-center justify-center gap-2" 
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
