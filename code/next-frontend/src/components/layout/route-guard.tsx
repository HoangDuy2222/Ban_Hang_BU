'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { authService } from '@/services/auth-service';

export const RouteGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();

  React.useEffect(() => {
    const user = authService.getUser();
    if (user) {
      const isAdminOrStaff = user.role === 'admin' || user.role === 'staff';
      
      // Chặn Admin truy cập trang người dùng (storefront)
      // Các trang Auth có thể được truy cập để đăng xuất hoặc xử lý riêng
      const isAuthPage = ['/login', '/register', '/forgot-password', '/reset-password'].includes(pathname);
      
      if (isAdminOrStaff && !pathname.startsWith('/admin') && !isAuthPage) {
        router.replace('/admin/products');
      }
    }
  }, [pathname, router]);

  return <>{children}</>;
};
