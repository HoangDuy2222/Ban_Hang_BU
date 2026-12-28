'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Bot, X, Sparkles, Headphones, LogIn } from 'lucide-react';
import { Button, message, Modal } from 'antd';
import { authService } from '@/services/auth-service';
import { cartService } from '@/services/cart-service';
import { User } from '@/types/auth';
import { usePathname, useRouter } from 'next/navigation';
import { AI_CHAT_TEXTS, AUTH_MODAL_TEXTS, CHAT_COMMON_TEXTS, STAFF_CHAT_TEXTS } from '@/constants/chat';
import { AiChatPanel } from './ai-chat-panel';
import { StaffChatPanel, ProductConsultPayload } from './staff-chat-panel';

type ActiveChatPanel = 'NONE' | 'AI' | 'STAFF';

export const ChatWidget = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [activePanel, setActivePanel] = useState<ActiveChatPanel>('NONE');
  const [user, setUser] = useState<User | null>(null);
  const [sessionId, setSessionId] = useState<string>('');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingProduct, setPendingProduct] = useState<ProductConsultPayload | null>(null);
  const [messageApi, contextHolder] = message.useMessage();

  const ensureGuestSessionId = useCallback(() => {
    let currentSessionId = localStorage.getItem('dshop_guest_session');
    if (!currentSessionId) {
      currentSessionId =
        'guest_' +
        Math.random().toString(36).substring(2, 15) +
        Math.random().toString(36).substring(2, 15);
      localStorage.setItem('dshop_guest_session', currentSessionId);
    }
    setSessionId(currentSessionId);
    return currentSessionId;
  }, []);

  useEffect(() => {
    const currentUser = authService.getUser();
    setUser(currentUser);

    if (!currentUser) {
      ensureGuestSessionId();
    }

    const handleAuthChange = () => {
      const updatedUser = authService.getUser();
      setUser(updatedUser);
      if (!updatedUser) {
        ensureGuestSessionId();
        setActivePanel((prev) => (prev === 'STAFF' ? 'NONE' : prev));
      }
    };

    window.addEventListener('pharmaflow_auth_change', handleAuthChange);
    return () => {
      window.removeEventListener('pharmaflow_auth_change', handleAuthChange);
    };
  }, [ensureGuestSessionId]);

  // Trigger product consultation directly in the dedicated Staff Chat panel
  useEffect(() => {
    const handleTriggerChatProduct = (e: Event) => {
      const customEvent = e as CustomEvent<ProductConsultPayload>;
      const prod = customEvent.detail;
      if (!prod) return;

      const currentUser = authService.getUser();
      if (!currentUser) {
        setIsAuthModalOpen(true);
        return;
      }

      setUser(currentUser);
      setPendingProduct(prod);
      setActivePanel('STAFF');
    };

    window.addEventListener('pharmaflow_trigger_chat_product', handleTriggerChatProduct);
    return () => {
      window.removeEventListener('pharmaflow_trigger_chat_product', handleTriggerChatProduct);
    };
  }, []);

  const handleAuthExpired = useCallback(() => {
    localStorage.removeItem('dshop_user');
    setUser(null);
    ensureGuestSessionId();
    setActivePanel((prev) => (prev === 'STAFF' ? 'NONE' : prev));
  }, [ensureGuestSessionId]);

  const handleAddToCart = useCallback(
    async (productId: number, productName: string) => {
      if (!user) {
        messageApi.warning(CHAT_COMMON_TEXTS.loginRequiredCart);
        return;
      }
      try {
        await cartService.addToCart(productId, 1);
        messageApi.success(`${CHAT_COMMON_TEXTS.cartAddSuccess} (${productName})`);
        window.dispatchEvent(new Event('pharmaflow_cart_change'));
      } catch {
        messageApi.error(CHAT_COMMON_TEXTS.cartAddError);
      }
    },
    [user, messageApi]
  );

  const handleToggleAi = () => {
    setActivePanel((prev) => (prev === 'AI' ? 'NONE' : 'AI'));
  };

  const handleToggleStaff = () => {
    if (activePanel === 'STAFF') {
      setActivePanel('NONE');
      return;
    }
    const currentUser = authService.getUser();
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    setUser(currentUser);
    setActivePanel('STAFF');
  };

  // Không hiển thị khung chat ở trang Admin hoặc khi người dùng đăng nhập là Admin/Staff
  const isAdminPage = pathname?.startsWith('/admin');
  const isAdminOrStaff = user?.role === 'admin' || user?.role === 'staff';

  if (isAdminPage || isAdminOrStaff) {
    return null;
  }

  const isAnyOpen = activePanel !== 'NONE';

  return (
    <>
      {contextHolder}

      {/* Two Separate Floating Trigger Buttons (Bottom-Right Stack) */}
      <div
        className={`fixed bottom-6 right-6 z-[90] flex-col items-end gap-3 transition-all duration-300 ${
          isAnyOpen ? 'hidden sm:flex' : 'flex'
        }`}
      >
        {/* 1. Pharmacist Consultation Trigger Button */}
        <div className="relative flex items-center justify-center">
          {activePanel !== 'STAFF' && (
            <div className="absolute inset-0 rounded-full bg-chat-btn-from/25 animate-ping opacity-60 pointer-events-none" />
          )}
          <button
            onClick={handleToggleStaff}
            className={`h-13 px-4 rounded-full bg-gradient-to-tr from-chat-btn-from via-chat-btn-via to-chat-btn-to hover:scale-105 active:scale-95 transition-all duration-300 border-0 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl relative cursor-pointer outline-none text-white font-extrabold text-xs sm:text-sm tracking-wide min-w-[128px] ${
              activePanel === 'STAFF' ? 'ring-2 ring-white ring-offset-2 ring-offset-emerald-600/30' : ''
            }`}
          >
            {activePanel === 'STAFF' ? (
              <>
                <X className="w-4 h-4 text-white" />
                <span>{STAFF_CHAT_TEXTS.triggerLabelOpen}</span>
              </>
            ) : (
              <>
                <Headphones className="w-4 h-4 text-white" />
                <span>{STAFF_CHAT_TEXTS.triggerLabelClosed}</span>
              </>
            )}
          </button>
        </div>

        {/* 2. AI Assistant Trigger Button */}
        <div className="relative flex items-center justify-center">
          <button
            onClick={handleToggleAi}
            className={`h-13 px-4 rounded-full bg-gradient-to-tr from-primary via-primary-container to-sky-500 hover:scale-105 active:scale-95 transition-all duration-300 border-0 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl relative cursor-pointer outline-none text-white font-extrabold text-xs sm:text-sm tracking-wide min-w-[128px] ${
              activePanel === 'AI' ? 'ring-2 ring-white ring-offset-2 ring-offset-primary/30' : ''
            }`}
          >
            {activePanel === 'AI' ? (
              <>
                <X className="w-4 h-4 text-white" />
                <span>{AI_CHAT_TEXTS.triggerLabelOpen}</span>
              </>
            ) : (
              <>
                <div className="relative flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                  <Sparkles className="absolute -top-1.5 -right-1.5 w-2.5 h-2.5 text-yellow-200 animate-pulse" />
                </div>
                <span>{AI_CHAT_TEXTS.triggerLabelClosed}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Dedicated AI Chat Panel */}
      <AiChatPanel
        isOpen={activePanel === 'AI'}
        user={user}
        sessionId={sessionId}
        onClose={() => setActivePanel('NONE')}
        onSwitchToStaff={handleToggleStaff}
        onAuthExpired={handleAuthExpired}
        onAddToCart={handleAddToCart}
        messageApi={messageApi}
      />

      {/* Dedicated Pharmacist Staff Chat Panel */}
      <StaffChatPanel
        isOpen={activePanel === 'STAFF'}
        user={user}
        pendingProduct={pendingProduct}
        onPendingProductHandled={() => setPendingProduct(null)}
        onClose={() => setActivePanel('NONE')}
        onAuthExpired={handleAuthExpired}
        onAddToCart={handleAddToCart}
        messageApi={messageApi}
      />

      {/* Auth Requirement Modal (for Guest clicking Pharmacist Chat) */}
      <Modal
        open={isAuthModalOpen}
        onCancel={() => setIsAuthModalOpen(false)}
        footer={null}
        centered
        width={380}
        closeIcon={null}
        rootClassName="premium-auth-modal"
        styles={{
          mask: {
            backdropFilter: 'blur(6px)',
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
          },
        }}
        modalRender={() => (
          <div className="premium-auth-modal-content pointer-events-auto flex flex-col rounded-2xl overflow-hidden bg-surface border border-outline-variant shadow-2xl">
            <div className="relative bg-gradient-to-tr from-chat-btn-from via-chat-btn-via to-chat-btn-to p-8 text-white flex flex-col items-center text-center overflow-hidden">
              <button
                onClick={() => setIsAuthModalOpen(false)}
                className="absolute top-4 right-4 p-1 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-colors duration-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="absolute -top-12 -left-12 w-32 h-32 rounded-full bg-white/10 blur-xl" />
              <div className="absolute -bottom-12 -right-12 w-32 h-32 rounded-full bg-white/10 blur-xl" />

              <div className="relative z-10 w-20 h-20 rounded-full bg-white/20 flex items-center justify-center border border-white/30 shadow-inner animate-pulse mb-4">
                <div className="absolute inset-1 rounded-full border border-white/20 animate-ping opacity-70" />
                <LogIn className="w-9 h-9 text-white drop-shadow-md" />
              </div>

              <h3 className="relative z-10 text-xl font-black tracking-tight text-white drop-shadow-sm">
                {AUTH_MODAL_TEXTS.title}
              </h3>
              <p className="relative z-10 text-xs text-white/95 mt-1.5 max-w-[280px] leading-relaxed">
                {AUTH_MODAL_TEXTS.subtitle}
              </p>
            </div>

            <div className="p-6 flex flex-col items-center text-center bg-surface">
              <p className="text-sm font-semibold text-on-surface-variant leading-relaxed mb-6">
                {AUTH_MODAL_TEXTS.body}
              </p>

              <div className="flex flex-col gap-2.5 w-full">
                <Button
                  type="primary"
                  className="w-full h-12 rounded-xl !bg-gradient-to-r from-chat-btn-from to-chat-btn-to hover:opacity-95 border-0 font-extrabold text-white text-sm shadow-md hover:scale-[1.01] active:scale-95 transition-all duration-200 flex items-center justify-center gap-2"
                  onClick={() => {
                    setIsAuthModalOpen(false);
                    setActivePanel('NONE');
                    router.push('/login');
                  }}
                >
                  <LogIn className="w-4 h-4" />
                  <span>{AUTH_MODAL_TEXTS.loginButton}</span>
                </Button>

                <Button
                  type="default"
                  className="w-full h-12 rounded-xl font-bold border-outline hover:border-primary hover:text-primary text-on-surface-variant text-sm active:scale-95 transition-all duration-200"
                  onClick={() => setIsAuthModalOpen(false)}
                >
                  {AUTH_MODAL_TEXTS.backButton}
                </Button>
              </div>
            </div>
          </div>
        )}
      />
    </>
  );
};
