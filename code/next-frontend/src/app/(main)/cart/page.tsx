import { CartContent } from '@/components/features/cart/cart-content';
import { APP_TEXT } from '@/constants/text';
import { productService } from '@/services/product-service';

export const metadata = {
  title: APP_TEXT.CART.PAGE_TITLE_META,
  description: APP_TEXT.CART.PAGE_DESC_META,
};

export default function CartPage() {

  return (
    <main className="flex-1 w-full">
      <CartContent />
    </main>
  );
}
