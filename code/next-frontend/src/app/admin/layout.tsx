'use client';

import React from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { APP_TEXT } from '@/constants/text';
import { ROUTES } from '@/constants/routes';
import { Package, KeyRound, LogOut, Warehouse, ShoppingCart, Tag, Users, Star, FolderTree, MessageSquare, Newspaper, Menu as MenuIcon } from 'lucide-react';
import { Button, Menu, Drawer, Popover } from 'antd';
import type { MenuProps } from 'antd';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth-service';
import { ASSETS } from '@/constants/assets';

interface LogoAccountMenuProps {
  children: (open: boolean) => React.ReactNode;
  onForgotPassword: () => void;
  onLogout: () => void;
}

function LogoAccountMenu({ children, onForgotPassword, onLogout }: LogoAccountMenuProps) {
  const [open, setOpen] = React.useState(false);

  const content = (
    <div className="w-56 flex flex-col gap-1">
      <Button
        type="text"
        danger
        onClick={() => {
          setOpen(false);
          onForgotPassword();
        }}
        className="w-full! flex! items-center! justify-start! text-left! gap-3! h-auto! py-2.5! px-3! rounded-xl! text-sm! font-bold! group transition-all duration-200 hover:bg-error-container!"
      >
        <div className="p-1.5 rounded-lg bg-surface transition-colors duration-200 group-hover:bg-error group-hover:text-on-error shadow-sm border border-outline-variant flex items-center justify-center shrink-0">
          <KeyRound className="w-4 h-4" />
        </div>
        <span>{APP_TEXT.ADMIN_LAYOUT.MENU_FORGOT_PASSWORD}</span>
      </Button>

      <div className="h-px bg-outline-variant/50 my-0.5" />

      <Button
        type="text"
        danger
        onClick={() => {
          setOpen(false);
          onLogout();
        }}
        className="w-full! flex! items-center! justify-start! text-left! gap-3! h-auto! py-2.5! px-3! rounded-xl! text-sm! font-bold! group transition-all duration-200 hover:bg-error-container!"
      >
        <div className="p-1.5 rounded-lg bg-surface transition-colors duration-200 group-hover:bg-error group-hover:text-on-error shadow-sm border border-outline-variant flex items-center justify-center shrink-0">
          <LogOut className="w-4 h-4" />
        </div>
        <span>{APP_TEXT.ADMIN_LAYOUT.BTN_LOGOUT}</span>
      </Button>
    </div>
  );

  return (
    <Popover
      content={content}
      trigger="click"
      placement="bottomLeft"
      arrow={false}
      open={open}
      onOpenChange={setOpen}
      styles={{
        container: {
          padding: 8,
          borderRadius: 16,
          border: '1px solid var(--outline-variant)',
          backgroundColor: 'var(--surface-container-lowest)',
        },
      }}
    >
      {children(open)}
    </Popover>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [adminName, setAdminName] = React.useState<string>(APP_TEXT.ADMIN_LAYOUT.ROLE);
  const [userRole, setUserRole] = React.useState<string>('');
  const [isAuthorized, setIsAuthorized] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  React.useEffect(() => {
    const user = authService.getUser();
    if (!user || (user.role !== 'admin' && user.role !== 'staff')) {
      router.replace('/login');
      return;
    }
    void Promise.resolve().then(() => {
      if (user.fullName) {
        setAdminName(user.fullName);
      }
      setUserRole(user.role);
      setIsAuthorized(true);
    });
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
      key: '/admin/categories',
      icon: <FolderTree className="w-5 h-5" />,
      label: APP_TEXT.ADMIN_LAYOUT.MENU_CATEGORIES,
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
    },
    {
      key: '/admin/promotions',
      icon: <Tag className="w-5 h-5" />,
      label: APP_TEXT.ADMIN_LAYOUT.MENU_PROMOTIONS,
    },
    {
      key: '/admin/reviews',
      icon: <Star className="w-5 h-5" />,
      label: APP_TEXT.ADMIN_LAYOUT.MENU_REVIEWS,
    },
    {
      key: ROUTES.ADMIN_NEWS,
      icon: <Newspaper className="w-5 h-5" />,
      label: APP_TEXT.ADMIN_LAYOUT.MENU_NEWS,
    },
    {
      key: '/admin/chats',
      icon: <MessageSquare className="w-5 h-5" />,
      label: APP_TEXT.ADMIN_LAYOUT.MENU_CHATS,
    }
  ];

  if (userRole === 'admin') {
    menuItems.push({
      key: '/admin/users',
      icon: <Users className="w-5 h-5" />,
      label: APP_TEXT.ADMIN_LAYOUT.MENU_USERS,
    });
  }

  const handleMenuClick: MenuProps['onClick'] = (e) => {
    router.push(e.key);
  };

  let selectedKey = pathname;
  if (pathname.startsWith('/admin/products')) {
    selectedKey = '/admin/products';
  } else if (pathname.startsWith('/admin/categories')) {
    selectedKey = '/admin/categories';
  } else if (pathname.startsWith('/admin/inventory')) {
    selectedKey = '/admin/inventory';
  } else if (pathname.startsWith('/admin/orders')) {
    selectedKey = '/admin/orders';
  } else if (pathname.startsWith('/admin/promotions')) {
    selectedKey = '/admin/promotions';
  } else if (pathname.startsWith('/admin/users')) {
    selectedKey = '/admin/users';
  } else if (pathname.startsWith('/admin/reviews')) {
    selectedKey = '/admin/reviews';
  } else if (pathname.startsWith(ROUTES.ADMIN_NEWS)) {
    selectedKey = ROUTES.ADMIN_NEWS;
  } else if (pathname.startsWith('/admin/chats')) {
    selectedKey = '/admin/chats';
  }

  const handleForgotPassword = (isMobile = false) => {
    router.push('/forgot-password');
    if (isMobile) setDrawerOpen(false);
  };

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-surface">
      <div className="p-6 pb-4">
        <LogoAccountMenu
          onForgotPassword={() => handleForgotPassword(isMobile)}
          onLogout={handleLogout}
        >
          {(_open) => (
            <div className="flex items-center justify-between gap-2 p-2 -m-2 rounded-2xl hover:bg-surface-container transition-colors duration-200 group cursor-pointer select-none">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 overflow-hidden rounded-xl flex items-center justify-center bg-surface-container-lowest shadow-sm border border-outline-variant transition-transform duration-300 group-hover:scale-105 group-hover:shadow-md shrink-0">
                  <Image src={ASSETS.LOGO} alt="Logo" width={40} height={40} className="object-contain w-full h-full p-1" />
                </div>
                <div className="flex flex-col min-w-0">
                  <h1 className="font-extrabold text-xl tracking-tight leading-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary transition-all duration-300">
                    {APP_TEXT.ADMIN_LAYOUT.APP_NAME}
                  </h1>
                  <span className="inline-flex items-center justify-center px-2 py-0.5 mt-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant text-[10px] font-bold uppercase tracking-widest w-max max-w-full truncate shadow-sm">
                    {adminName}
                  </span>
                </div>
              </div>
            </div>
          )}
        </LogoAccountMenu>
      </div>

      <nav className="flex-1 mt-2 pb-4 overflow-y-auto scrollbar-hide">
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={(e) => {
            handleMenuClick(e);
            if (isMobile) setDrawerOpen(false);
          }}
          className="border-none bg-transparent font-bold text-sm"
        />
      </nav>
    </div>
  );

  return (
    <div className="flex h-screen bg-surface-container text-on-surface font-sans overflow-hidden">
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex w-64 bg-surface border-r border-outline-variant flex-col h-full flex-shrink-0 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10 relative">
        {renderSidebarContent(false)}
      </aside>

      {/* Sidebar Drawer for Mobile/Tablet */}
      <Drawer
        placement="left"
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        styles={{ body: { padding: 0 } }}
        size={256}
        closable={false}
      >
        {renderSidebarContent(true)}
      </Drawer>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden h-16 bg-surface border-b border-outline-variant flex items-center justify-between px-4 flex-shrink-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              type="text"
              icon={<MenuIcon className="w-6 h-6 text-on-surface" />}
              onClick={() => setDrawerOpen(true)}
              className="flex items-center justify-center p-0 w-10 h-10 rounded-lg hover:bg-surface-container flex-shrink-0"
            />
            <LogoAccountMenu
              onForgotPassword={() => handleForgotPassword(false)}
              onLogout={handleLogout}
            >
              {(_open) => (
                <div className="flex items-center gap-2 min-w-0 cursor-pointer select-none py-1 px-1.5 -mx-1.5 rounded-xl hover:bg-surface-container transition-colors">
                  <div className="w-8 h-8 overflow-hidden rounded-lg flex items-center justify-center bg-surface-container-lowest border border-outline-variant flex-shrink-0">
                    <Image src={ASSETS.LOGO} alt="Logo" width={28} height={28} className="object-contain w-full h-full p-0.5" />
                  </div>
                  <h1 className="font-extrabold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary truncate">
                    {APP_TEXT.ADMIN_LAYOUT.APP_NAME}
                  </h1>
                </div>
              )}
            </LogoAccountMenu>
          </div>
          <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant text-[10px] font-bold uppercase tracking-widest flex-shrink-0 max-w-[100px] truncate">
            {adminName}
          </span>
        </header>

        {/* Main Content Scroll Container */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
