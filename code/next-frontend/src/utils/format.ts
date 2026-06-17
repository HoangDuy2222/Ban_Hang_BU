export function formatVnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCompactVnd(amount: number): string {
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1).replace(/\.0$/, '')}tr`;
  }
  if (amount >= 1_000) {
    return `${Math.round(amount / 1_000)}k`;
  }
  return formatVnd(amount);
}

export function discountPercent(price: number, promotionPrice?: number | null): string | null {
  if (!promotionPrice || promotionPrice >= price) return null;
  const pct = Math.round(((price - promotionPrice) / price) * 100);
  return `-${pct}%`;
}

import { ROUTES } from '@/constants/routes';

export function productHref(slug: string): string {
  return ROUTES.product(slug);
}
