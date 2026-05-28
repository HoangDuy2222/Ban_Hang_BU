'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Typography } from 'antd';
import { APP_TEXT } from '@/constants/text';
import { AuthFooter } from '@/components/shared/auth-footer';

const { Text, Title } = Typography;

interface AuthLayoutProps {
  children: React.ReactNode;
  bannerTitle: string;
  bannerDescription: string;
  bannerImage: string;
  currentAction: string;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  bannerTitle,
  bannerDescription,
  bannerImage,
  currentAction,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-surface-bright">
      {/* Header */}
      <header className="h-20 border-b border-outline-variant/30 flex items-center bg-surface-dim px-6 lg:px-10 sticky top-0 z-50">
        <div className="flex w-full items-center justify-between max-w-[1440px] mx-auto">
          <Link href="/" className="text-title-lg font-bold text-primary flex items-center gap-4">
            {APP_TEXT.BRAND_NAME}
            <span className="h-6 w-[1.5px] bg-primary ml-3 mr-3 block"></span>
            <span className="text-on-surface font-medium">{currentAction}</span>
          </Link>
          <Link href="" className="text-primary hover:underline text-sm font-medium">
            {APP_TEXT.AUTH.HELP}
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 bg-primary flex flex-col items-center">
        <div className="max-w-[1440px] w-full flex-1 flex flex-col lg:flex-row items-center justify-between px-6 lg:px-20 py-10 lg:py-20 gap-10">
          
          {/* Left Banner */}
          <div className="hidden lg:flex flex-col items-center text-center text-on-primary w-full max-w-3xl">
             <div className="relative w-full aspect-[4/3] max-w-[400px] mb-12 shadow-high rounded-xl overflow-hidden">
               <Image 
                 src={bannerImage}
                 alt={APP_TEXT.PRODUCT.BANNER_IMAGE_ALT}
                 fill 
                 sizes="(max-width: 1024px) 100vw, 400px"
                 className="object-cover" 
                 priority
               />
               <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/90 to-transparent" />
             </div>
             <Title className="!text-on-primary !text-5xl !font-bold !mb-6 !leading-tight">
               {bannerTitle}
             </Title>
             <Text className="!text-on-primary/90 !text-xl !mb-6 !leading-tight">
               {bannerDescription}
             </Text>
          </div>

          {/* Right Form Slot */}
          <div className="w-full lg:w-1/2 flex justify-center lg:justify-end">
            {children}
          </div>
        </div>
      </main>

      {/* Footer */}
      <AuthFooter />
    </div>
  );
};
