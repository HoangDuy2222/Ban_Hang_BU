'use client';

import React, { Suspense } from 'react';
import { ASSETS } from '@/constants/assets';
import { AuthLayout } from '@/components/layout/auth-layout';
import { ResetPasswordForm } from '@/components/features/auth/reset-password-form';
import { APP_TEXT } from '@/constants/text';

function ResetPasswordContent() {
  return (
    <AuthLayout
      currentAction={APP_TEXT.AUTH.RESET_PASSWORD}
      bannerTitle={APP_TEXT.AUTH.RESET_BANNER_TITLE}
      bannerDescription={APP_TEXT.AUTH.RESET_BANNER_DESC}
      bannerImage={ASSETS.BG_AUTH}
    >
      <ResetPasswordForm />
    </AuthLayout>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">{APP_TEXT.AUTH.LOADING}</div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}
