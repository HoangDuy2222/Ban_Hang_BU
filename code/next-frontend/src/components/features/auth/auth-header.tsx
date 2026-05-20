'use client';

import React from 'react';
import { Typography } from 'antd';

const { Title } = Typography;

interface AuthHeaderProps {
  title: string;
}

export const AuthHeader: React.FC<AuthHeaderProps> = ({ title }) => {
  return (
    <Title level={3} className="mb-8! !mt-0 !font-bold text-on-surface">
      {title}
    </Title>
  );
};
