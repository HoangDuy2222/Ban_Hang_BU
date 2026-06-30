'use client';

import React, { Suspense } from 'react';
import { ASSETS } from '@/constants/assets';
import { AuthLayout } from '@/components/layout/auth-layout';
import { ForgotPasswordForm } from '@/components/features/auth/forgot-password-form';
import { APP_TEXT } from '@/constants/text';

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      currentAction={APP_TEXT.AUTH.FORGOT_PASSWORD}
      bannerTitle={APP_TEXT.AUTH.FORGOT_1}
      bannerDescription={APP_TEXT.AUTH.FORGOT_PASSWORD_DESC}
      bannerImage={ASSETS.BG_AUTH}
    >
      <ForgotPasswordForm />
    </AuthLayout>
  );
}


