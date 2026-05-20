import React from 'react';
import { Button } from 'antd';
import type { ButtonProps } from 'antd';

// Interface defined
export interface BaseButtonProps extends ButtonProps {
  customVariant?: 'primary' | 'secondary' | 'ghost';
}

export const BaseButton: React.FC<BaseButtonProps> = ({ customVariant = 'primary', ...props }) => {
  return <Button {...props} />;
};
