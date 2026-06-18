'use client';

import React, { useState, useEffect } from 'react';
import { Upload, Modal, App, Tooltip } from 'antd';
import { PlusOutlined, StarFilled, StarOutlined } from '@ant-design/icons';
import type { UploadFile, UploadProps } from 'antd';
import { productService } from '@/services/product-service';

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
      if (file.status === 'done' && !file.url && file.response && (file.response as any).url) {
        file.url = (file.response as any).url;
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
      message.success('Tải ảnh thành công');
    } catch (err) {
      console.error(err);
      message.error('Tải ảnh thất bại');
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
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        {originNode}
        {file.status === 'done' && (
          <Tooltip title={isPrimary ? "Ảnh đại diện" : "Đặt làm ảnh đại diện"}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleSetPrimary(file.uid);
              }}
              style={{
                position: 'absolute',
                top: 4,
                left: 4,
                background: 'rgba(0, 0, 0, 0.45)',
                color: isPrimary ? '#faad14' : '#fff',
                border: 'none',
                borderRadius: '4px',
                padding: '4px 6px',
                cursor: 'pointer',
                zIndex: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isPrimary ? <StarFilled /> : <StarOutlined />}
            </button>
          </Tooltip>
        )}
      </div>
    );
  };

  const uploadButton = (
    <button style={{ border: 0, background: 'none' }} type="button">
      <PlusOutlined />
      <div style={{ marginTop: 8 }}>Tải ảnh lên</div>
    </button>
  );

  return (
    <div>
      <div className="mb-2 text-sm text-gray-500">
        Ảnh có biểu tượng <StarFilled className="text-yellow-500" /> sẽ được chọn làm ảnh đại diện chính của sản phẩm.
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
