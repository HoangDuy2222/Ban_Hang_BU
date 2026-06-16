import { OrdersContent } from '@/components/features/orders/orders-content';
import { Header } from '@/components/shared/header';
import { AuthFooter } from '@/components/shared/auth-footer';

export const metadata = {
  title: 'Lịch sử đơn hàng | DSHOP',
  description: 'Quản lý và theo dõi danh sách các đơn hàng đã đặt của bạn tại DSHOP',
};

export default function OrdersPage() {
  return (
    <div className="flex flex-col min-h-screen bg-surface-container-low">
      <Header />
      <main className="flex-1 w-full">
        <OrdersContent />
      </main>
      <AuthFooter />
    </div>
  );
}
