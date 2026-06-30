'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Typography } from 'antd';
import { ASSETS } from '@/constants/assets';
import { HelpCircle } from 'lucide-react';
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
    <div className="min-h-screen flex flex-col" style={{ background: 'linear-gradient(135deg, var(--inverse-primary), var(--primary-container), var(--primary-container))' }}>
      {/* Header */}
      <header className="h-20 border-b border-outline-variant/20 flex items-center bg-primary/70 backdrop-blur-md px-6 lg:px-10 sticky top-0 z-50 shadow-sm transition-all duration-300">
        <div className="flex w-full items-center justify-between max-w-[1440px] mx-auto">
          <Link href="/" className="flex items-center gap-4 group">
            <Image
              src={ASSETS.LOGO_LIGHT}
              alt={APP_TEXT.BRAND_NAME}
              width={50}
              height={50}
              style={{ width: 'auto', height: 'auto' }}
              priority
            />
            <span className="text-2xl! font-extrabold text-secondary-container transition-transform group-hover:scale-105">
              {APP_TEXT.BRAND_NAME}
            </span>
            <span className="h-6 w-[2px] bg-on-primary ml-2 mr-2 rounded-full"></span>
            <span className="text-on-primary font-medium text-lg tracking-wide">{currentAction}</span>
          </Link>
          <Link href="/login" className="flex items-center gap-2 text-on-primary! hover:text-primary-container px-4 py-2 rounded-full hover:bg-on-primary transition-all duration-300 font-medium text-sm">
            <HelpCircle className="w-5 h-5" />
            <span>{APP_TEXT.AUTH.HELP}</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center">
        <div className="max-w-[1440px] w-full flex-1 flex flex-col lg:flex-row items-center justify-between px-6 lg:px-20 py-10 lg:py-20 gap-10">

          {/* Left Banner */}
          <div className="hidden lg:flex flex-col items-center text-center text-on-primary w-full max-w-3xl">
            <div className="relative w-full aspect-[5/3] max-w-[500px] mb-12  rounded-xl overflow-hidden">
              <Image
                src={bannerImage}
                alt={APP_TEXT.AUTH.BANNER_IMAGE_ALT}
                fill
                className="object-cover"
                priority
              />
            </div>
            <Title className="!text-on-primary !text-5xl !font-bold !mb-6 !leading-tight">
              {bannerTitle}
            </Title>
            <Text className="!text-on-primary !text-xl !mb-6 !leading-tight">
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
