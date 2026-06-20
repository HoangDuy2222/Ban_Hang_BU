import React from 'react';
import { APP_TEXT } from '@/constants/text';
import { Metadata } from 'next';
import PolicyContent from '@/components/features/policy/policy-content';

export const metadata: Metadata = {
  title: `Chính sách | ${APP_TEXT.BRAND_NAME}`,
  description: APP_TEXT.POLICY.PAGE_DESC,
};

export default function PolicyPage() {
  return (
    <main className="flex-1 w-full bg-surface">
      {/* Header section */}
      <section className="py-12 md:py-16 bg-surface-container-lowest border-b border-outline-variant/20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-on-surface mb-4 leading-tight">
              {APP_TEXT.POLICY.PAGE_TITLE}
            </h1>
            <p className="text-lg text-on-surface-variant">
              {APP_TEXT.POLICY.PAGE_DESC}
            </p>
          </div>
        </div>
      </section>

      {/* Main content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <PolicyContent />
        </div>
      </section>
      </main>
  );
}
