export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  ORDERS: '/orders',
  CART: '/cart',
  CHECKOUT: '/checkout',
  CHAT: '/chat',
  PROFILE: '/profile',
  DEFAULT_CATEGORIES_SLUG: '/category',
  product: (slug: string) => `/product/${slug}` as const,
} as const;

export const CART_API = {
  GET: '/api/v1/cart',
  ADD: '/api/v1/cart/add',
  UPDATE_ITEM: (id: number) => `/api/v1/cart/item/${id}` as const,
  REMOVE_ITEM: (id: number) => `/api/v1/cart/item/${id}` as const,
  CLEAR: '/api/v1/cart/clear',
} as const;

export const ORDERS_API = {
  GET: '/api/v1/orders',
  CHECKOUT: '/api/v1/orders/checkout',
  CANCEL: (id: number) => `/api/v1/orders/${id}/cancel` as const,
} as const;

export const AUTH_EVENTS = {
  AUTH_CHANGE: 'pharmaflow_auth_change',
} as const;
