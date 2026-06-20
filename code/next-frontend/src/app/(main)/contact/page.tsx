import React from 'react';
import { APP_TEXT } from '@/constants/text';
import { Metadata } from 'next';
import ContactForm from '@/components/features/contact/contact-form';
import ContactInfo from '@/components/features/contact/contact-info';
import ContactFaq from '@/components/features/contact/contact-faq';

export const metadata: Metadata = {
  title: `Liên hệ | ${APP_TEXT.BRAND_NAME}`,
  description: APP_TEXT.CONTACT.PAGE_DESC,
};

export default function ContactPage() {
  return (
    <main className="flex-1 w-full bg-surface">
      {/* Header section */}
      <section className="py-12 md:py-16 bg-surface-container-lowest border-b border-outline-variant/20">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-primary mb-4 leading-tight">
              {APP_TEXT.CONTACT.PAGE_TITLE}
            </h1>
            <p className="text-lg text-on-surface-variant">
              {APP_TEXT.CONTACT.PAGE_DESC}
            </p>
          </div>
        </div>
      </section>

      {/* Main content */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <ContactForm />
            </div>
            <div className="lg:col-span-1">
              <ContactInfo />
            </div>
          </div>
        </div>
      </section>

      <ContactFaq />
    </main>
  );
}
