export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  ORDERS: '/orders',
  CART: '/cart',
  CHAT: '/chat',
  PROFILE: '/profile',
  DEFAULT_CATEGORIES_SLUG: '/category',
  product: (slug: string) => `/product/${slug}` as const,
} as const;

export const AUTH_EVENTS = {
  AUTH_CHANGE: 'pharmaflow_auth_change',
} as const;
