'use client';

import { Suspense } from 'react';
import { ASSETS } from '@/constants/assets';
import { AuthLayout } from '@/components/layout/auth-layout';
import { RegisterForm } from '@/components/features/auth/register-form';
import { APP_TEXT } from '@/constants/text';

export default function RegisterPage() {
  return (
    <AuthLayout
      currentAction={APP_TEXT.AUTH.REGISTER}
      bannerTitle={APP_TEXT.AUTH.REGISTER_BANNER_TITLE}
      bannerDescription={APP_TEXT.AUTH.REGISTER_BANNER_DESC}
      bannerImage={ASSETS.BG_AUTH}
    >
      <RegisterForm />
    </AuthLayout>
  );
}
