import { OrdersContent } from '@/components/features/orders/orders-content';

import { APP_TEXT } from '@/constants/text';

export const metadata = {
  title: APP_TEXT.ORDERS.PAGE_TITLE_META,
  description: APP_TEXT.ORDERS.PAGE_DESC_META,
};

export default function OrdersPage() {
  return (
    <main className="flex-1 w-full">
      <OrdersContent />
    </main>
  );
}
