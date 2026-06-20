'use client';

import React, { useState, useEffect } from 'react';
import { productService } from '@/services/product-service';
import { APP_TEXT } from '@/constants/text';
import { Upload, Spin, App } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';

const { Dragger } = Upload;

interface ImageUploaderProps {
  onUploadSuccess: (url: string) => void;
  defaultImage?: string;
}

export default function ImageUploader({ onUploadSuccess, defaultImage }: ImageUploaderProps) {
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(defaultImage || null);
  const { message } = App.useApp();

  useEffect(() => {
    setPreview(defaultImage || null);
  }, [defaultImage]);

  const customRequest: UploadProps['customRequest'] = async ({ file, onSuccess, onError }) => {
    setLoading(true);
    try {
      // Preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file as File);

      // Upload
      const res = await productService.uploadImage(file as File);
      onUploadSuccess(res.url);
      setPreview(res.url);
      message.success('Tải ảnh thành công');
      onSuccess?.(res);
    } catch (err) {
      console.error(err);
      message.error(APP_TEXT.ADMIN_PRODUCT.IMAGE_UPLOAD_ERROR);
      onError?.(err as Error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-on-surface-variant">{APP_TEXT.ADMIN_PRODUCT.FORM_IMAGES}</label>
      <Dragger
        customRequest={customRequest}
        showUploadList={false}
        accept="image/*"
        disabled={loading}
        className="w-full relative overflow-hidden bg-surface-container hover:bg-surface-dim"
      >
        {preview ? (
          <div className="h-40 w-full relative">
            <img src={preview} alt="Preview" className="w-full h-full object-contain" />
            {loading && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <Spin description={APP_TEXT.ADMIN_PRODUCT.IMAGE_UPLOAD_UPLOADING} />
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-40">
            {loading ? (
              <Spin description={APP_TEXT.ADMIN_PRODUCT.IMAGE_UPLOAD_UPLOADING} />
            ) : (
              <>
                <p className="ant-upload-drag-icon">
                  <InboxOutlined className="text-4xl text-primary" />
                </p>
                <p className="ant-upload-text font-medium text-on-surface-variant mt-4">
                  {APP_TEXT.ADMIN_PRODUCT.IMAGE_UPLOADER_DRAG}
                </p>
                <p className="ant-upload-hint text-sm text-outline mt-1">
                  {APP_TEXT.ADMIN_PRODUCT.IMAGE_UPLOADER_SUPPORT}
                </p>
              </>
            )}
          </div>
        )}
      </Dragger>
    </div>
  );
}
