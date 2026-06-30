'use client';

import React from 'react';
import { ConfigProvider, App } from 'antd';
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
            colorBgElevated: 'var(--surface-container-lowest)',
            colorBgLayout: 'var(--surface)',

            colorText: 'var(--on-surface)',
            colorTextSecondary: 'var(--on-surface-variant)',

            colorBorder: 'var(--outline)',
            colorBorderSecondary: 'var(--outline-variant)',
            colorSplit: 'var(--outline-variant)',

            fontFamily: 'var(--font-sans)',
            borderRadius: 6,

            controlHeight: 40,
            controlHeightLG: 48,
            controlHeightSM: 32,
          },

          components: {
            Menu: {
              itemBg: 'transparent',
              itemSelectedBg: 'var(--primary)',
              itemSelectedColor: 'var(--on-primary)',
              itemHoverBg: 'var(--surface-container)',
              itemHoverColor: 'var(--primary)',
              itemColor: 'var(--on-surface-variant)',
              itemBorderRadius: 12,
              itemMarginInline: 16,
              iconSize: 20,
              itemHeight: 48,
            },

            Button: {
              borderRadiusLG: 4,
              borderRadius: 4,
              controlHeightLG: 48,
              fontWeight: 600,
              colorPrimary: 'var(--primary)',
              colorPrimaryHover: 'var(--on-primary-fixed-variant)',
            },

            Message: {
              contentBg: 'var(--surface-container-low)',
              colorText: 'var(--tertiary)',
              colorInfo: 'var(--primary)',
              colorSuccess: 'var(--tertiary)',
              colorError: 'var(--error)',
              colorWarning: 'var(--error)',
              colorWarningText: 'var(--error)',
              colorErrorText: 'var(--error)',
            },

            Card: {
              borderRadiusLG: 8,
              boxShadow: '0 4px 6px rgb(0 0 0 / 0.07)',
            },

            Input: {
              borderRadius: 4,
              controlHeightLG: 48,
              colorBorder: 'var(--secondary-container)',
              activeBorderColor: 'var(--primary)',
              hoverBorderColor: 'var(--primary)',
              colorError: 'var(--error)',
              colorErrorBorder: 'var(--error)',

            },
            InputNumber: {
              colorBorder: 'var(--secondary-container)',
              activeBorderColor: 'var(--primary)',
              hoverBorderColor: 'var(--primary)',
              colorError: 'var(--error)',
              colorErrorBorder: 'var(--error)',
            },

            DatePicker: {
              colorBorder: 'var(--secondary-container)',
              activeBorderColor: 'var(--primary)',
              hoverBorderColor: 'var(--primary)',
            },

            Select: {
              colorBorder: 'var(--secondary-container)',
              activeBorderColor: 'var(--primary)',
              hoverBorderColor: 'var(--primary)',
              colorError: 'var(--error)',
              colorErrorBorder: 'var(--error)',
            },

            Modal: {
              borderRadiusLG: 12,
            },

            Typography: {
              colorTextHeading: 'var(--on-surface)',
              fontWeightStrong: 700,
            },

            Form: {
              verticalLabelMargin: '0 0 4px',
              verticalLabelPadding: '0 0 0',
            },

            Radio: {
              colorPrimary: 'var(--secondary-container)',
              colorPrimaryHover: 'var(--on-secondary-container)',
            },

            Checkbox: {
              colorPrimary: 'var(--primary)',
              colorPrimaryHover: 'var(--on-primary-fixed-variant)',
            },


            Table: {
              headerBg: 'var(--surface-container)',
              headerColor: 'var(--on-surface)',
              headerBorderRadius: 8,
              rowHoverBg: 'var(--surface-container-lowest)',
            },
          },
        }}
      >
        <App>
          {children}
        </App>
      </ConfigProvider>
    </StyleProvider>
  );
}