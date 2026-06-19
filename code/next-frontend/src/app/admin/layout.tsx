'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { APP_TEXT } from '@/constants/text';
import { LayoutDashboard, Package, KeyRound, LogOut, Warehouse, ShoppingCart } from 'lucide-react';
import { Button, Menu } from 'antd';
import type { MenuProps } from 'antd';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth-service';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [adminName, setAdminName] = React.useState<string>(APP_TEXT.ADMIN_LAYOUT.ROLE);

  const [isAuthorized, setIsAuthorized] = React.useState(false);

  React.useEffect(() => {
    const user = authService.getUser();
    if (!user || (user.role !== 'admin' && user.role !== 'staff')) {
      router.replace('/login');
      return;
    }
    if (user.fullName) {
      setAdminName(user.fullName);
    }
    setIsAuthorized(true);
  }, [router]);

  if (!isAuthorized) {
    return <div className="min-h-screen bg-surface-container" />;
  }

  const handleLogout = async () => {
    await authService.logout();
    router.push('/login');
  };

  const menuItems: MenuProps['items'] = [
    // {
    //   key: '/admin',
    //   icon: <LayoutDashboard className="w-5 h-5" />,
    //   label: APP_TEXT.ADMIN_LAYOUT.MENU_DASHBOARD,
    // },
    {
      key: '/admin/products',
      icon: <Package className="w-5 h-5" />,
      label: APP_TEXT.ADMIN_LAYOUT.MENU_PRODUCTS,
    },
    {
      key: '/admin/inventory',
      icon: <Warehouse className="w-5 h-5" />,
      label: APP_TEXT.ADMIN_LAYOUT.MENU_INVENTORY,
    },
    {
      key: '/admin/orders',
      icon: <ShoppingCart className="w-5 h-5" />,
      label: APP_TEXT.ADMIN_LAYOUT.MENU_ORDERS,
    }
    // {
    //   key: '/admin/forgot-password',
    //   icon: <KeyRound className="w-5 h-5" />,
    //   label: APP_TEXT.ADMIN_LAYOUT.MENU_FORGOT_PASSWORD,
    // }
  ];

  const handleMenuClick: MenuProps['onClick'] = (e) => {
    router.push(e.key);
  };

  let selectedKey = pathname;
  if (pathname.startsWith('/admin/products')) {
    selectedKey = '/admin/products';
  } else if (pathname.startsWith('/admin/inventory')) {
    selectedKey = '/admin/inventory';
  } else if (pathname.startsWith('/admin/orders')) {
    selectedKey = '/admin/orders';
  }

  return (
    <div className="flex h-screen bg-surface-container text-on-surface font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-surface border-r border-outline-variant flex flex-col h-full flex-shrink-0 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10 relative">
        <div className="p-6 pb-8">
          <div className="flex items-center gap-3 group cursor-default">
            <div className="w-12 h-12 overflow-hidden rounded-xl flex items-center justify-center bg-white shadow-sm border border-outline-variant transition-transform duration-300 group-hover:scale-105 group-hover:shadow-md">
              <Image src="/img/logo.png" alt="Logo" width={40} height={40} className="object-contain w-full h-full p-1" />
            </div>
            <div className="flex flex-col">
              <h1 className="font-extrabold text-xl tracking-tight leading-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary transition-all duration-300">{APP_TEXT.ADMIN_LAYOUT.APP_NAME}</h1>
              <span className="inline-flex items-center justify-center px-2 py-0.5 mt-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant text-[10px] font-bold uppercase tracking-widest w-max shadow-sm">
                {adminName}
              </span>
            </div>
          </div>
        </div>

        <nav className="flex-1 mt-2 overflow-y-auto scrollbar-hide">
          <Menu
            mode="inline"
            selectedKeys={[selectedKey]}
            items={menuItems}
            onClick={handleMenuClick}
            className="border-none bg-transparent font-bold text-sm"
          />
        </nav>

        <div className="p-4 border-t border-outline-variant bg-surface-container/30">
          <Button
            type="text"
            danger
            onClick={() => router.push('/forgot-password')}
            className="w-full flex items-left justify-left gap-3 h-auto py-3 px-4 rounded-xl text-sm font-bold group transition-all duration-300 hover:bg-error-container"
          >
            <div className="p-1.5 rounded-lg bg-surface transition-colors duration-300 group-hover:bg-error group-hover:text-on-error shadow-sm border border-outline-variant flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <span>{APP_TEXT.ADMIN_LAYOUT.MENU_FORGOT_PASSWORD}</span>
          </Button>
          <Button
            type="text"
            danger
            onClick={handleLogout}
            className="mt-3 w-full flex items-left justify-left gap-3 h-auto py-3 px-4 rounded-xl text-sm font-bold group transition-all duration-300 hover:bg-error-container"
          >
            <div className="p-1.5 rounded-lg bg-surface transition-colors duration-300 group-hover:bg-error group-hover:text-on-error shadow-sm border border-outline-variant flex items-center justify-center">
              <LogOut className="w-4 h-4" />
            </div>
            <span>{APP_TEXT.ADMIN_LAYOUT.BTN_LOGOUT}</span>
          </Button>

        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-y-auto overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}
