import { APP_TEXT } from '@/constants/text';

export function viewMoreProducts(count: number | string) {
  return `Xem thêm ${count} sản phẩm`;
}

export function selectVariantMsg(name: string) {
  return `Đã chọn phân loại ${name}!`;
}

export function addedToCart(name: string) {
  return `Đã thêm ${name} vào giỏ hàng!`;
}

export function addedToWholesale(name: string) {
  return `Đã thêm ${name} vào đơn hàng sỉ!`;
}

export function soldLabel(sold: number | string) {
  return `Đã bán ${sold}%`;
}

export function loginRequired(featureName: string) {
  return `Vui lòng đăng nhập để truy cập ${featureName}!`;
}

export function ratingSummary(star: number, count: number) {
  return `${star ?? 0} (${(count ?? 0).toLocaleString('vi-VN')})`;
}

export function wholesaleTierRange(min: number, max?: number) {
  return max ? `${min} - ${max}` : `${min}+`;
}

export function stockCount(quantity: number) {
  return `${APP_TEXT.PRODUCT.IN_STOCK} (${quantity.toLocaleString('vi-VN')} ${APP_TEXT.PRODUCT.BOX})`;
}

export function reviewCount(count: number) {
  return `(${count.toLocaleString('vi-VN')} ${APP_TEXT.PRODUCT.REVIEWS})`;
}

export function savePercent(percent: number) {
  return `${percent}%`;
}

export function normalizeSlug(str: string): string {
  if (!str) return '';
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
