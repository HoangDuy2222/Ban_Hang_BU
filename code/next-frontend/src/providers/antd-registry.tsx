'use client';

import React from 'react';
import { ConfigProvider, App, theme, type MappingAlgorithm } from 'antd';
import {
  createCache,
  extractStyle,
  StyleProvider,
} from '@ant-design/cssinjs';
import type Entity from '@ant-design/cssinjs/es/Cache';
import { useServerInsertedHTML } from 'next/navigation';

const cssVarAlgorithm: MappingAlgorithm = (seedToken, mapToken) => {
  const baseMap = mapToken ?? theme.defaultAlgorithm(seedToken);

  return {
    ...baseMap,
    // Primary
    colorPrimary: 'var(--primary)',
    colorPrimaryHover: 'var(--on-primary-fixed-variant)',
    colorPrimaryActive: 'var(--on-primary-fixed)',
    colorPrimaryBg: 'var(--primary-fixed)',
    colorPrimaryBgHover: 'var(--primary-fixed-dim)',
    colorPrimaryBorder: 'var(--primary-fixed-dim)',
    colorPrimaryBorderHover: 'var(--primary-container)',
    colorPrimaryText: 'var(--primary)',
    colorPrimaryTextHover: 'var(--on-primary-fixed-variant)',
    colorPrimaryTextActive: 'var(--on-primary-fixed)',

    // Success
    colorSuccess: 'var(--tertiary)',
    colorSuccessHover: 'var(--tertiary-container)',
    colorSuccessActive: 'var(--on-tertiary-fixed-variant)',
    colorSuccessBg: 'var(--on-tertiary-container)',
    colorSuccessBgHover: 'var(--tertiary-fixed)',
    colorSuccessBorder: 'var(--tertiary-fixed-dim)',
    colorSuccessBorderHover: 'var(--tertiary-container)',
    colorSuccessText: 'var(--tertiary)',
    colorSuccessTextHover: 'var(--tertiary-container)',
    colorSuccessTextActive: 'var(--on-tertiary-fixed-variant)',

    // Warning (Popconfirm icon, alerts...)
    colorWarning: 'var(--secondary-container)',
    colorWarningHover: 'var(--secondary)',
    colorWarningActive: 'var(--on-secondary-container)',
    colorWarningBg: 'var(--secondary-fixed)',
    colorWarningBgHover: 'var(--secondary-fixed-dim)',
    colorWarningBorder: 'var(--secondary-fixed-dim)',
    colorWarningBorderHover: 'var(--secondary-container)',
    colorWarningText: 'var(--secondary-container)',
    colorWarningTextHover: 'var(--secondary)',
    colorWarningTextActive: 'var(--on-secondary-container)',

    // Error (Danger buttons, validation...)
    colorError: 'var(--error)',
    colorErrorHover: 'var(--on-error-container)',
    colorErrorActive: 'var(--on-error-container)',
    colorErrorBg: 'var(--error-container)',
    colorErrorBgHover: 'var(--error-container)',
    colorErrorBgFilledHover: 'var(--error-container)',
    colorErrorBgActive: 'var(--error-container)',
    colorErrorBorder: 'var(--error)',
    colorErrorBorderHover: 'var(--on-error-container)',
    colorErrorText: 'var(--error)',
    colorErrorTextHover: 'var(--on-error-container)',
    colorErrorTextActive: 'var(--on-error-container)',

    // Info & Link
    colorInfo: 'var(--primary)',
    colorInfoHover: 'var(--on-primary-fixed-variant)',
    colorInfoActive: 'var(--on-primary-fixed)',
    colorInfoBg: 'var(--primary-fixed)',
    colorInfoBgHover: 'var(--primary-fixed-dim)',
    colorInfoBorder: 'var(--primary-fixed-dim)',
    colorInfoBorderHover: 'var(--primary-container)',
    colorInfoText: 'var(--primary)',
    colorInfoTextHover: 'var(--on-primary-fixed-variant)',
    colorInfoTextActive: 'var(--on-primary-fixed)',
    colorLink: 'var(--primary)',
    colorLinkHover: 'var(--on-primary-fixed-variant)',
    colorLinkActive: 'var(--on-primary-fixed)',

    // Surface, Text & Border
    colorBgBase: 'var(--background)',
    colorBgContainer: 'var(--surface-container-lowest)',
    colorBgElevated: 'var(--surface-container-lowest)',
    colorBgLayout: 'var(--surface)',
    colorText: 'var(--on-surface)',
    colorTextSecondary: 'var(--on-surface-variant)',
    colorBorder: 'var(--outline)',
    colorBorderSecondary: 'var(--outline-variant)',
  };
};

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
          algorithm: [theme.defaultAlgorithm, cssVarAlgorithm],
          token: {
            colorSplit: 'var(--outline-variant)',
            controlOutline: 'var(--primary-fixed)',
            colorErrorOutline: 'var(--error-container)',
            colorWarningOutline: 'var(--secondary-fixed)',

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