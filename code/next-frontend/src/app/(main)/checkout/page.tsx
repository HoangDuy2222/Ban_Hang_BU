import { CheckoutContent } from '@/components/features/checkout/checkout-content';
import { Suspense } from 'react';

import { APP_TEXT } from '@/constants/text';

export const metadata = {
  title: APP_TEXT.CHECKOUT.PAGE_TITLE_META,
  description: APP_TEXT.CHECKOUT.PAGE_DESC_META,
};

export default function CheckoutPage() {
  return (
    <main className="flex-1 w-full">
      <Suspense fallback={
        <div className="flex justify-center items-center min-h-100">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      }>
        <CheckoutContent />
      </Suspense>
    </main>
  );
}
