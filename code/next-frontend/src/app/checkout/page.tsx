import { CheckoutContent } from '@/components/features/checkout/checkout-content';
import { Header } from '@/components/shared/header';
import { AuthFooter } from '@/components/shared/auth-footer';
import { Suspense } from 'react';

export const metadata = {
  title: 'Thanh toán | DSHOP',
  description: 'Hoàn tất thông tin thanh toán đơn hàng tại DSHOP',
};

export default function CheckoutPage() {
  return (
    <div className="flex flex-col min-h-screen bg-surface-container-low">
      <Header />
      <main className="flex-1 w-full">
        <Suspense fallback={
          <div className="flex justify-center items-center min-h-100">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        }>
          <CheckoutContent />
        </Suspense>
      </main>
      <AuthFooter />
    </div>
  );
}
