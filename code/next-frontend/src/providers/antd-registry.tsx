'use client';

import React from 'react';
import { ConfigProvider } from 'antd';
import {
  createCache,
  extractStyle,
  StyleProvider,
} from '@ant-design/cssinjs';
import type Entity from '@ant-design/cssinjs/es/Cache';
import { useServerInsertedHTML } from 'next/navigation';

export function AntdProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const cache = React.useMemo<Entity>(() => createCache(), []);

  useServerInsertedHTML(() => (
    <style
      id="antd"
      dangerouslySetInnerHTML={{
        __html: extractStyle(cache, true),
      }}
    />
  ));

  return (
    <StyleProvider cache={cache}>
      <ConfigProvider
        theme={{
          token: {
            colorPrimary: 'var(--primary)',
            colorSuccess: 'var(--tertiary)',
            colorWarning: 'var(--secondary-container)',
            colorError: 'var(--error)', 
            colorErrorBg: 'var(--error-container)',
            colorErrorBorder: 'var(--error)',
            colorErrorText: 'var(--error)',
            colorInfo: 'var(--primary)',

            colorBgBase: 'var(--background)',
            colorBgContainer: 'var(--surface-container-lowest)',
            colorBgElevated: 'var(--surface-container-highest)',
            colorBgLayout: 'var(--surface)',

            colorText: 'var(--on-surface)',
            colorTextSecondary: 'var(--on-surface-variant)',

            colorBorder: 'var(--outline)',
            colorBorderSecondary: 'var(--outline-variant)',
            colorSplit: 'var(--outline-variant)',

            fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
            borderRadius: 6,

            controlHeight: 40,
            controlHeightLG: 48,
            controlHeightSM: 32,
          },

          components: {
            Button: {
              borderRadius: 4,
              controlHeightLG: 48,
              fontWeight: 600,
              colorPrimary: 'var(--primary)',
              colorPrimaryHover: 'var(--on-primary-fixed-variant)',
            },

            Message: {
              contentBg: 'var(--surface-container-low)', // Sử dụng biến thay vì mã màu cứng
              colorText: 'var(--primary)', 
              colorInfo: 'var(--primary)',
            },

            Card: {
              borderRadiusLG: 8,
              boxShadow: 'var(--shadow-md)',
            },

            Input: {
              borderRadius: 4,
              controlHeightLG: 48,
            },

            Modal: {
              borderRadiusLG: 12,
            },

            Typography: {
              colorTextHeading: 'var(--on-surface)',
              fontWeightStrong: 700,
            },

            Form: {
              verticalLabelMargin: '0 0 4px', // Đưa nhãn gần input hơn
              verticalLabelPadding: '0 0 0',
            },

            Radio: {
              colorPrimary: 'var(--primary)', // Đảm bảo tick chọn có màu xanh
            },
          },
        }}
      >
        {children}
      </ConfigProvider>
    </StyleProvider>
  );
}