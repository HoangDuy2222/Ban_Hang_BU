'use client';
import React, { useState } from 'react';
import { Form, Input, Select, Button, App } from 'antd';
import { APP_TEXT } from '@/constants/text';
import { Send } from 'lucide-react';

export default function ContactForm() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const { message } = App.useApp();

  const onFinish = async (values: Record<string, string>) => {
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
    <div className="bg-surface-container-lowest p-6 md:p-8 rounded-2xl shadow-sm border border-outline-variant/30">
      <h2 className="text-2xl font-bold text-on-surface mb-6">{APP_TEXT.CONTACT.FORM_TITLE}</h2>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        requiredMark={false}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4">
          <Form.Item
            label={<span className="font-semibold text-on-surface-variant">{APP_TEXT.CONTACT.FORM_NAME}</span>}
            name="name"
            rules={[{ required: true, message: APP_TEXT.CHECKOUT.VALIDATION_NAME }]}
          >
            <Input placeholder={APP_TEXT.CONTACT.FORM_NAME_PLACEHOLDER} />
          </Form.Item>
          
          <Form.Item
            label={<span className="font-semibold text-on-surface-variant">{APP_TEXT.CONTACT.FORM_EMAIL}</span>}
            name="email"
            rules={[
              { required: true, message: APP_TEXT.CHECKOUT.VALIDATION_EMAIL },
              { type: 'email', message: APP_TEXT.CHECKOUT.VALIDATION_EMAIL }
            ]}
          >
            <Input placeholder={APP_TEXT.CONTACT.FORM_EMAIL_PLACEHOLDER} />
          </Form.Item>
        </div>

        <Form.Item
          label={<span className="font-semibold text-on-surface-variant">{APP_TEXT.CONTACT.FORM_SUBJECT}</span>}
          name="subject"
        >
          <Select 
            placeholder={APP_TEXT.CONTACT.FORM_SUBJECT_PLACEHOLDER}
            options={APP_TEXT.CONTACT.SUBJECT_OPTIONS}
          />
        </Form.Item>

        <Form.Item
          label={<span className="font-semibold text-on-surface-variant">{APP_TEXT.CONTACT.FORM_MESSAGE}</span>}
          name="message"
          rules={[{ required: true, message: APP_TEXT.CONTACT.FORM_ERROR }]}
        >
          <Input.TextArea 
            placeholder={APP_TEXT.CONTACT.FORM_MESSAGE_PLACEHOLDER} 
            rows={5}
            style={{ resize: 'none' }}
          />
        </Form.Item>

        <Form.Item className="mb-0">
          <Button 
            type="primary" 
            htmlType="submit" 
            loading={loading}
            icon={<Send size={18} />}
            className="w-full md:w-auto mt-2"
          >
            {APP_TEXT.CONTACT.FORM_SUBMIT}
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}
