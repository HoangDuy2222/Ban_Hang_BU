import { OrdersContent } from '@/components/features/orders/orders-content';

import { APP_TEXT } from '@/constants/text';

export const metadata = {
  title: APP_TEXT.ORDERS.PAGE_TITLE_META,
  description: APP_TEXT.ORDERS.PAGE_DESC_META,
};

import { ASSETS } from '@/constants/assets';
import Image from 'next/image';

export default function OrdersPage() {
  return (
    <main className="flex-1 w-full relative">
      {/* Background Image */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Image
          src={ASSETS.BG_HOME1}
          alt="Orders Background"
          fill
          className="object-cover opacity-40 mix-blend-overlay"
          unoptimized
        />
        <div className="absolute inset-0 bg-surface-container-low/70 backdrop-blur-[2px]" />
      </div>

      <div className="relative z-10">
        <OrdersContent />
      </div>
    </main>
  );
}
