'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, ShoppingCart, User as FileText, LogOut, ChevronDown, ShieldAlert } from 'lucide-react';
import { Button, message, Dropdown, MenuProps, Avatar, Input } from 'antd';
import { ASSETS } from '@/constants/assets';
import { useRouter, usePathname } from 'next/navigation';
import { APP_TEXT } from '@/constants/text';
import { ROUTES, AUTH_EVENTS } from '@/constants/routes';
import { authService } from '@/services/auth-service';
import { User } from '@/types/auth';
import { loginRequired } from '@/utils/text-utils';

export const Header = () => {

  const [messageApi, contextHolder] = message.useMessage();
  const router = useRouter();
  const pathname = usePathname();
  const [keyword, setKeyword] = useState('');

  // Luôn null lúc đầu để SSR và lần render hydrate khớp; đọc localStorage trong useEffect (chỉ client).
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    void Promise.resolve().then(() => {
      setUser(authService.getUser());
    });

    const handleAuthChange = () => {
      setUser(authService.getUser());
    };

    window.addEventListener(
      AUTH_EVENTS.AUTH_CHANGE,
      handleAuthChange
    );

    return () => {
      window.removeEventListener(
        AUTH_EVENTS.AUTH_CHANGE,
        handleAuthChange
      );
    };
  }, []);

  const handleProtectedAction = (path: string, featureName: string) => {
    if (!user) {
      messageApi.warning(loginRequired(featureName));
      router.push(ROUTES.HOME);
    } else {
      router.push(path);
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    messageApi.success(APP_TEXT.HEADER.LOGOUT_SUCCESS);
    router.push(ROUTES.HOME);
  };

  const userMenuItems: MenuProps['items'] = [
    // {
    //   key: 'profile',
    //   label: <span className="font-medium">{APP_TEXT.HEADER.PROFILE}</span>,
    //   icon: <UserIcon className="w-4 h-4" />,
    // },
    {
      key: 'forgot-password',
      label: <span className="font-medium">{APP_TEXT.HEADER.FORGOT_PASSWORD}</span>,
      icon: <ShieldAlert className="w-4 h-4" />,
      onClick: () => router.push(ROUTES.FORGOT_PASSWORD),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      label: <span className="text-error font-medium">{APP_TEXT.HEADER.LOGOUT}</span>,
      icon: <LogOut className="w-4 h-4 text-error" />,
      onClick: handleLogout,
    },
  ];

  return (
    <>
      {contextHolder}
      <header className="bg-primary text-on-primary sticky top-0 z-50 shadow-lg border-b border-primary-container h-24 flex items-center">
        <div className="w-full px-xl flex items-center justify-between h-full gap-xl">

          {/* LEFT: Logo */}
          <div className="flex items-center shrink-0">
            <Link href={ROUTES.HOME} className="flex items-center gap-3">
              <Image
                src={ASSETS.LOGO_LIGHT}
                alt={APP_TEXT.BRAND_NAME}
                width={90}
                height={24}
                style={{ width: 'auto', height: 'auto' }}
                priority
              />
              <span className="ml-1 text-secondary-container! font-bold text-2xl">{APP_TEXT.BRAND_NAME}</span>
            </Link>
          </div>

          <div className="hidden md:flex flex-col items-center justify-center gap-2 flex-1">
            {/* Search bar */}
            <div className="flex items-center bg-background rounded-lg px-md py-xs border border-on-primary-container/30 focus-within:border-inverse-primary focus-within:ring-1 focus-within:ring-inverse-primary/40 transition-all duration-200 w-full max-w-[520px]">
              <Search className="text-on-background w-5 h-5 mr-2 shrink-0" />
              <Input
                variant="borderless"
                className="bg-transparent focus:ring-0 text-body-md w-full outline-none text-on-background placeholder:text-inverse-primary/70"
                placeholder={APP_TEXT.HEADER.SEARCH_PLACEHOLDER}
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && keyword.trim()) {
                    router.push(`/search?q=${encodeURIComponent(keyword.trim())}`);
                  }
                }}
              />
            </div>

            {/* Nav links */}
            <nav className="flex items-center gap-lg">
              <Link
                href={ROUTES.HOME}
                className={pathname === ROUTES.HOME ? "text-on-primary! font-semibold text-sm border-b-2 border-on-primary pb-0.5" : "text-inverse-primary! text-sm font-medium hover:text-on-primary transition-colors duration-200"}
              >
                {APP_TEXT.HEADER.HOME}
              </Link>
              <Link href={ROUTES.ABOUT} className={pathname === ROUTES.ABOUT ? "text-on-primary! font-semibold text-sm border-b-2 border-on-primary pb-0.5" : "text-inverse-primary! text-sm font-medium hover:text-on-primary transition-colors duration-200"}>
                {APP_TEXT.HEADER.VECHUNGTOI}
              </Link>
              <Link href={ROUTES.CONTACT} className={pathname === ROUTES.CONTACT ? "text-on-primary! font-semibold text-sm border-b-2 border-on-primary pb-0.5" : "text-inverse-primary! text-sm font-medium hover:text-on-primary transition-colors duration-200"}>
                {APP_TEXT.HEADER.LIENHE}
              </Link>
              {/* <Link href={ROUTES.BLOG} className={pathname === ROUTES.BLOG ? "text-on-primary! font-semibold text-sm border-b-2 border-on-primary pb-0.5" : "text-inverse-primary! text-sm font-medium hover:text-on-primary transition-colors duration-200"}>
                {APP_TEXT.HEADER.BLOG}
              </Link> */}
              <Link href={ROUTES.POLICY} className={pathname === ROUTES.POLICY ? "text-on-primary! font-semibold text-sm border-b-2 border-on-primary pb-0.5" : "text-inverse-primary! text-sm font-medium hover:text-on-primary transition-colors duration-200"}>
                {APP_TEXT.HEADER.CHINHSACH}
              </Link>
            </nav>
          </div>

          {/* RIGHT: Actions */}
          <div className="flex items-center gap-1 shrink-0">

            {/* Đơn hàng */}
            <div
              onClick={() => handleProtectedAction(ROUTES.ORDERS, APP_TEXT.HEADER.ORDERS)}
              className="flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg hover:bg-primary-container transition-colors duration-200 cursor-pointer text-background hover:text-on-primary group"
            >
              <FileText className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
              <span className="text-[10px] font-medium leading-none">{APP_TEXT.HEADER.ORDERS}</span>
            </div>

            {/* Giỏ hàng */}
            <div
              onClick={() => handleProtectedAction(ROUTES.CART, APP_TEXT.HEADER.CART)}
              className="flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg hover:bg-primary-container transition-colors duration-200 cursor-pointer text-background hover:text-on-primary group"
            >
              <ShoppingCart className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
              <span className="text-[10px] font-medium leading-none">{APP_TEXT.HEADER.CART}</span>
            </div>

            {/* Chat */}
            {/* <div
              onClick={() => handleProtectedAction(ROUTES.CHAT, APP_TEXT.HEADER.CHAT)}
              className="flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg hover:bg-primary-container transition-colors duration-200 cursor-pointer text-background hover:text-on-primary group"
            >
              <MessageCircle className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
              <span className="text-[10px] font-medium leading-none">{APP_TEXT.HEADER.CHAT}</span>
            </div> */}

            {/* Divider */}
            <div className="w-px h-8 bg-background mx-1 shrink-0" />

            {/* Tài khoản (đã đăng nhập) */}
            {user && (
              <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
                <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-primary-container transition-colors duration-200 cursor-pointer group">
                  <Avatar
                    size={36}
                    className="bg-on-primary text-primary text-sm font-bold shrink-0 ring-2 ring-on-primary-container group-hover:ring-inverse-primary transition-all duration-200"
                  >
                    {user.fullName ? user.fullName.charAt(0).toUpperCase() : APP_TEXT.HEADER.AVATAR_FALLBACK}
                  </Avatar>
                  <div className="hidden lg:flex flex-col leading-tight">
                    <span className="text-[11px] text-inverse-primary leading-none mb-0.5">{APP_TEXT.HEADER.ACCOUNT}</span>
                    <span className="text-sm font-semibold text-on-primary leading-tight truncate max-w-[110px]">
                      {user.fullName || user.email}
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-inverse-primary group-hover:text-on-primary transition-colors duration-200 hidden lg:block" />
                </div>
              </Dropdown>
            )}

            {/* Nút Đăng nhập (chưa đăng nhập) */}
            {!user && (
              <Link href={ROUTES.LOGIN} className="ml-1">
                <Button
                  shape="round"
                  className="bg-on-primary text-primary font-semibold px-6 h-10 shadow-sm border-0 hover:bg-on-primary-container hover:text-primary transition-colors duration-200"
                >
                  {APP_TEXT.HEADER.LOGIN}
                </Button>
              </Link>
            )}
          </div>

        </div>
      </header>
    </>
  );
};
