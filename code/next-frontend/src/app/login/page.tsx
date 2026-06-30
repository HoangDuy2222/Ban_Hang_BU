'use client';

import React from 'react';
import { Suspense } from 'react';
import { ASSETS } from '@/constants/assets';
import { AuthLayout } from '@/components/layout/auth-layout';
import { LoginForm } from '@/components/features/auth/login-form';
import { APP_TEXT } from '@/constants/text';

export default function LoginPage() {
  return (
    <AuthLayout
      currentAction={APP_TEXT.AUTH.LOGIN}
      bannerTitle= {APP_TEXT.AUTH.TEXT_BANNER}
      bannerDescription= {APP_TEXT.AUTH.TEXT_BANNER_1}
      bannerImage={ASSETS.BG_AUTH}
    >
      <LoginForm />
    </AuthLayout>
  );
}
