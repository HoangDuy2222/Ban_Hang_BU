export { productService } from '@/services/product-service';

/** @deprecated Dùng productService.getProducts() */
export const fetchProducts = () => import('@/services/product-service').then((m) => m.productService.getProducts());
