'use client';

import React, { useState, useEffect } from 'react';
import { Upload, Modal, App, Tooltip, Button } from 'antd';
import { PlusOutlined, StarFilled, StarOutlined } from '@ant-design/icons';
import type { UploadFile, UploadProps } from 'antd';
import { productService } from '@/services/product-service';
import { APP_TEXT } from '@/constants/text';

interface MultiImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  maxCount?: number;
}

export default function MultiImageUploader({ images, onChange, maxCount = 5 }: MultiImageUploaderProps) {
  const { message } = App.useApp();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState('');

  useEffect(() => {
    const currentUrls = fileList.filter(f => f.status === 'done' && f.url).map(f => f.url);
    const propsUrls = images || [];
    const isDifferent = JSON.stringify(currentUrls) !== JSON.stringify(propsUrls);

    if (isDifferent) {
      setFileList(
        propsUrls.map((url, index) => ({
          uid: `-existing-${index}-${url}`,
          name: `image-${index}.png`,
          status: 'done',
          url: url,
        }))
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [images]);

  const getBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });

  const handlePreview = async (file: UploadFile) => {
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj as File);
    }
    setPreviewImage(file.url || (file.preview as string));
    setPreviewOpen(true);
  };

  const handleChange: UploadProps['onChange'] = ({ fileList: newFileList }) => {
    // Ensure file.url is populated from file.response for newly uploaded files
    const updatedFileList = newFileList.map(file => {
      if (file.status === 'done' && !file.url && file.response && (file.response as { url?: string }).url) {
        file.url = (file.response as { url?: string }).url;
      }
      return file;
    });

    // Sync the local state
    setFileList(updatedFileList);

    // Extract URLs for the parent component
    const uploadedUrls = updatedFileList
      .filter((file) => file.status === 'done' && file.url)
      .map((file) => file.url as string);

    // Delay the update to avoid React's "update component while rendering" error
    setTimeout(() => {
      onChange(uploadedUrls);
    }, 0);
  };

  const customRequest: UploadProps['customRequest'] = async ({ file, onSuccess, onError, onProgress }) => {
    try {
      // Create a temporary preview URL for immediate feedback
      const fileObj = file as File;
      const res = await productService.uploadImage(fileObj);
      
      // Let Upload know it succeeded and pass the response
      onSuccess?.({ url: res.url });
      message.success(APP_TEXT.ADMIN_PRODUCT.UPLOAD_SUCCESS);
    } catch (err) {
      console.error(err);
      message.error(APP_TEXT.ADMIN_PRODUCT.UPLOAD_ERROR);
      onError?.(err as Error);
    }
  };

  const handleSetPrimary = (uid: string) => {
    const updatedFileList = [...fileList];
    const index = updatedFileList.findIndex(f => f.uid === uid);
    if (index > 0) {
      const item = updatedFileList.splice(index, 1)[0];
      updatedFileList.unshift(item); // Move to front
      
      setFileList(updatedFileList);
      const uploadedUrls = updatedFileList
        .filter((file) => file.status === 'done' && file.url)
        .map((file) => file.url as string);
        
      setTimeout(() => {
        onChange(uploadedUrls);
      }, 0);
    }
  };

  const itemRender = (originNode: React.ReactElement, file: UploadFile, currFileList: UploadFile[]) => {
    const isPrimary = currFileList.indexOf(file) === 0;
    return (
      <div className="relative w-full h-full group" style={{ minHeight: '100px' }}>
        {originNode}
        {file.status === 'done' && (
          <div className="absolute top-1 left-1 z-10">
            <Tooltip title={isPrimary ? APP_TEXT.ADMIN_PRODUCT.PRIMARY_IMAGE : APP_TEXT.ADMIN_PRODUCT.SET_PRIMARY_IMAGE}>
              <Button
                type="text"
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSetPrimary(file.uid);
                }}
                className={`flex items-center justify-center rounded border-none bg-black/45 hover:bg-black/60 !w-7 !h-7 !min-w-0 !p-0 ${isPrimary ? 'text-yellow-500 hover:text-yellow-400' : 'text-white hover:text-gray-200'}`}
                icon={isPrimary ? <StarFilled /> : <StarOutlined />}
              />
            </Tooltip>
          </div>
        )}
      </div>
    );
  };

  const uploadButton = (
    <Button type="text" className="flex flex-col items-center justify-center w-full h-full border-0 bg-transparent">
      <PlusOutlined />
      <div className="mt-2">{APP_TEXT.ADMIN_PRODUCT.UPLOAD_IMAGE}</div>
    </Button>
  );

  return (
    <div>
      <div className="mb-2 text-sm text-gray-500">
        {APP_TEXT.ADMIN_PRODUCT.PRIMARY_IMAGE_GUIDE_PRE}<StarFilled className="text-yellow-500" />{APP_TEXT.ADMIN_PRODUCT.PRIMARY_IMAGE_GUIDE_POST}
      </div>
      <Upload
        customRequest={customRequest}
        listType="picture-card"
        fileList={fileList}
        onPreview={handlePreview}
        onChange={handleChange}
        itemRender={itemRender}
        accept="image/*"
        multiple
        maxCount={maxCount}
      >
        {fileList.length >= maxCount ? null : uploadButton}
      </Upload>

      <Modal open={previewOpen} footer={null} onCancel={() => setPreviewOpen(false)}>
        <img alt="preview" style={{ width: '100%' }} src={previewImage} />
      </Modal>
    </div>
  );
}
