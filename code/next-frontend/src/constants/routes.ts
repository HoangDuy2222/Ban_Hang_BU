export const ROUTES = {
  HOME: '/',
  ABOUT: '/about',
  CONTACT: '/contact',
  BLOG: '/blog',
  POLICY: '/policy',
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

export const ADMIN_ORDERS_API = {
  GET_OVERVIEW: '/api/v1/admin/orders/overview',
  GET: '/api/v1/admin/orders',
  GET_DETAIL: (id: number) => `/api/v1/admin/orders/${id}` as const,
  UPDATE_STATUS: (id: number) => `/api/v1/admin/orders/${id}/status` as const,
  CANCEL: (id: number) => `/api/v1/admin/orders/${id}/cancel` as const,
} as const;

export const ADMIN_USERS_API = {
  GET: '/api/v1/admin/users',
  CREATE: '/api/v1/admin/users',
  UPDATE: (id: number) => `/api/v1/admin/users/${id}` as const,
  UPDATE_STATUS: (id: number) => `/api/v1/admin/users/${id}/status` as const,
  DELETE: (id: number) => `/api/v1/admin/users/${id}` as const,
} as const;

export const ADMIN_REVIEWS_API = {
  GET: '/api/v1/admin/reviews',
  GET_DETAIL: (id: number) => `/api/v1/admin/reviews/${id}` as const,
  RESPOND: (id: number) => `/api/v1/admin/reviews/${id}/respond` as const,
  DELETE: (id: number) => `/api/v1/admin/reviews/${id}` as const,
} as const;

export const USER_REVIEWS_API = {
  GET_USER_REVIEWS: '/api/v1/reviews/user',
  CREATE: '/api/v1/reviews',
  UPDATE: (id: number) => `/api/v1/reviews/${id}` as const,
} as const;

export const AUTH_EVENTS = {
  AUTH_CHANGE: 'pharmaflow_auth_change',
} as const;
