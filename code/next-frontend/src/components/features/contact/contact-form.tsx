'use client';
import React, { useState } from 'react';
import { Form, Input, Select, Button, App, Typography } from 'antd';
import { APP_TEXT } from '@/constants/text';
import { Send, User, Mail, MessageSquare, HelpCircle } from 'lucide-react';
import { contactSchema, ContactFormData } from '@/schemas/contact';
import { createZodRule } from '@/utils/validation';

const { Text, Title } = Typography;

export default function ContactForm() {
  const [form] = Form.useForm<ContactFormData>();
  const [loading, setLoading] = useState(false);
  const { message } = App.useApp();

  const onFinish = async (values: ContactFormData) => {
    setLoading(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      message.success(APP_TEXT.CONTACT.FORM_SUCCESS);
      form.resetFields();
    } catch (error) {
      console.error('Error submitting form:', error);
      message.error(APP_TEXT.CONTACT.FORM_ERROR);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface-container-lowest p-8 md:p-10 rounded-3xl shadow-high border border-outline-variant/30 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10 translate-x-1/2 -translate-y-1/2"></div>
      
      <Title level={2} className="!text-3xl font-black text-on-surface !mb-2">
        {APP_TEXT.CONTACT.FORM_TITLE}
      </Title>
      <Text type="secondary" className="block mb-8 text-base">
        {APP_TEXT.CONTACT.PAGE_DESC}
      </Text>

      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        requiredMark={false}
        size="large"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          <Form.Item
            label={<span className="font-semibold text-on-surface-variant">{APP_TEXT.CONTACT.FORM_NAME}</span>}
            name="name"
            rules={[createZodRule(contactSchema, form, 'name')]}
            required
          >
            <Input 
              prefix={<User className="w-5 h-5 text-outline mr-2" />}
              placeholder={APP_TEXT.CONTACT.FORM_NAME_PLACEHOLDER} 
              className="rounded-xl"
            />
          </Form.Item>
          
          <Form.Item
            label={<span className="font-semibold text-on-surface-variant">{APP_TEXT.CONTACT.FORM_EMAIL}</span>}
            name="email"
            rules={[createZodRule(contactSchema, form, 'email')]}
            required
          >
            <Input 
              prefix={<Mail className="w-5 h-5 text-outline mr-2" />}
              placeholder={APP_TEXT.CONTACT.FORM_EMAIL_PLACEHOLDER} 
              className="rounded-xl"
            />
          </Form.Item>
        </div>

        <Form.Item
          label={<span className="font-semibold text-on-surface-variant">{APP_TEXT.CONTACT.FORM_SUBJECT}</span>}
          name="subject"
          className="mb-4"
        >
          <Select 
            placeholder={APP_TEXT.CONTACT.FORM_SUBJECT_PLACEHOLDER}
            options={APP_TEXT.CONTACT.SUBJECT_OPTIONS}
            className="rounded-xl"
            suffixIcon={<HelpCircle className="w-5 h-5 text-outline" />}
          />
        </Form.Item>

        <Form.Item
          label={<span className="font-semibold text-on-surface-variant">{APP_TEXT.CONTACT.FORM_MESSAGE}</span>}
          name="message"
          rules={[createZodRule(contactSchema, form, 'message')]}
        >
          <Input.TextArea 
            placeholder={APP_TEXT.CONTACT.FORM_MESSAGE_PLACEHOLDER} 
            rows={5}
            style={{ resize: 'none' }}
            className="rounded-xl pt-3"
          />
        </Form.Item>

        <Form.Item className="mb-0 mt-8">
          <Button 
            type="primary" 
            htmlType="submit" 
            loading={loading}
            icon={<Send size={18} />}
            className="w-full h-12 rounded-xl font-bold text-base shadow-md hover:shadow-lg transition-all"
          >
            {APP_TEXT.CONTACT.FORM_SUBMIT}
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}
