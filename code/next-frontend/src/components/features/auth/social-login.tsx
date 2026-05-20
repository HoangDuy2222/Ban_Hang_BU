'use client';

import React from 'react';
import { Button, Divider, Typography } from 'antd';
import Image from 'next/image';
import { APP_TEXT } from '@/constants/text';

const { Text } = Typography;

export const SocialLogin: React.FC = () => {
  return (
    <>
      <Divider plain={true} className="!my-6 !border-outline-variant">
        <Text  className="text-on-surface-variant text-[10px] uppercase tracking-[0.2em] px-4 font-medium">
          {APP_TEXT.AUTH.OR}
        </Text>
      </Divider>
      
      <Button 
        className="w-full h-12 flex items-center justify-center gap-3 border-outline-variant hover:border-primary hover:bg-surface-container-low transition-all" 
        size="large"
        icon={
          <Image 
            src={APP_TEXT.AUTH.GOOGLE_IMG} 
            alt={APP_TEXT.AUTH.GOOGLE}
            width={20} 
            height={20} 
          />
        }
      >
        <span className="font-semibold">{APP_TEXT.AUTH.CONTINUE_WITH_GOOGLE}</span>
      </Button>
    </>
  );
};
