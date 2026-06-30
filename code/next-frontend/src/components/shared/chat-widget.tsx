'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Bot, X, Send, Sparkles, Headphones, Trash2, Loader, ShoppingCart, Info, LogIn } from 'lucide-react';
import { Button, Input, message, Badge, Modal } from 'antd';
import { chatService, ChatMessage } from '@/services/chat-service';
import { authService } from '@/services/auth-service';
import { cartService } from '@/services/cart-service';
import { User } from '@/types/auth';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { AUTH_MODAL_TEXTS, CHAT_WIDGET_TEXTS } from '@/constants/chat';

export const ChatWidget = () => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [sessionId, setSessionId] = useState<string>('');
  const [chatType, setChatType] = useState<'AI' | 'STAFF'>('AI');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [messageApi, contextHolder] = message.useMessage();

  useEffect(() => {
    // Check if user is logged in
    const currentUser = authService.getUser();
    setUser(currentUser);

    // Initialize session ID for guest
    if (!currentUser) {
      let currentSessionId = localStorage.getItem('dshop_guest_session');
      if (!currentSessionId) {
        currentSessionId = 'guest_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        localStorage.setItem('dshop_guest_session', currentSessionId);
      }
      setSessionId(currentSessionId);
    }

    // Handle authentication change event
    const handleAuthChange = () => {
      const updatedUser = authService.getUser();
      setUser(updatedUser);
      // Refresh history when login status changes
      loadChatHistory(updatedUser);
    };

    window.addEventListener('pharmaflow_auth_change', handleAuthChange);
    return () => {
      window.removeEventListener('pharmaflow_auth_change', handleAuthChange);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadChatHistory(user);
    }
  }, [isOpen, user, sessionId]);

  // Poll every 5s in STAFF mode: picks up pharmacist replies AND admin session close
  useEffect(() => {
    if (!isOpen || chatType !== 'STAFF') return;

    const interval = setInterval(() => {
      if (document.hidden) return; // Skip polling if tab is inactive/backgrounded
      loadChatHistory(user); // no forceMode → auto-detect, will switch to AI if admin closed
    }, 5000);

    return () => clearInterval(interval);
  }, [isOpen, chatType, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    const handleTriggerChatProduct = async (e: Event) => {
      const customEvent = e as CustomEvent;
      const prod = customEvent.detail;
      if (!prod) return;

      // 1. Open the widget
      setIsOpen(true);

      const currentUser = authService.getUser();
      if (!currentUser) {
        setIsAuthModalOpen(true);
        return;
      }

      try {
        setLoading(true);
        // 2. Request staff support (automatically switches conversation mode to STAFF in DB)
        await chatService.requestStaff();
        
        // 3. Send product information message to staff
        const formattedPrice = prod.price ? prod.price.toLocaleString('vi-VN') + ' VND' : 'Liên hệ';
        const msgContent = `Tôi cần tư vấn về sản phẩm:\n- Tên: ${prod.name}\n- SKU: ${prod.sku || 'N/A'}\n- Giá: ${formattedPrice}`;
        
        await chatService.sendCustomerMessage(msgContent, prod.id);
        
        // 4. Force load chat history in STAFF mode
        await loadChatHistory(currentUser, 'STAFF');
        messageApi.success('Đã gửi thông tin sản phẩm và kết nối với Dược sĩ.');
      } catch (error) {
        console.error('Failed to trigger product chat:', error);
        messageApi.error('Không thể kết nối Dược sĩ lúc này.');
      } finally {
        setLoading(false);
      }
    };

    window.addEventListener('pharmaflow_trigger_chat_product', handleTriggerChatProduct);
    return () => {
      window.removeEventListener('pharmaflow_trigger_chat_product', handleTriggerChatProduct);
    };
  }, [user, sessionId]);

  const loadChatHistory = async (currentUser: User | null, forceMode?: 'AI' | 'STAFF') => {
    try {
      if (currentUser) {
        // Authenticated customer
        const history = await chatService.getCustomerHistory();
        setMessages(history);

        // If forceMode is set (e.g., right after a switch), use it directly
        // to avoid stale history overriding the just-changed mode
        if (forceMode) {
          setChatType(forceMode);
          return;
        }

        // Determine mode from the LAST mode-switching announcement in history
        const AI_TO_BACK = 'chuyển về chế độ trợ lý AI';
        const AI_REQUEST_STAFF = 'yêu cầu được hỗ trợ bởi Dược sĩ';

        const lastAnnouncement = [...history]
          .reverse()
          .find(
            m =>
              m.senderType === 'AI' &&
              (m.content.includes(AI_REQUEST_STAFF) || m.content.includes(AI_TO_BACK))
          );

        if (lastAnnouncement?.content.includes(AI_TO_BACK)) {
          setChatType('AI');
        } else if (
          lastAnnouncement?.content.includes(AI_REQUEST_STAFF) ||
          history.some(m => m.senderType === 'STAFF')
        ) {
          setChatType('STAFF');
        } else {
          setChatType('AI');
        }
      } else if (sessionId) {
        // Guest
        const history = await chatService.getGuestHistory(sessionId);
        setMessages(history);
        setChatType('AI');
      }
    } catch (error: any) {
      // Silently ignore 429 (rate limit) during background polling
      if (error.response?.status === 429) return;
      console.error('Failed to load chat history:', error);
      if (error.response?.status === 401) {
        // Hết hạn hoặc sai token, xóa user cục bộ và chuyển sang chế độ khách ẩn danh
        localStorage.removeItem('dshop_user');
        setUser(null);

        let currentSessionId = localStorage.getItem('dshop_guest_session');
        if (!currentSessionId) {
          currentSessionId = 'guest_' + Math.random().toString(36).substring(2, 15);
          localStorage.setItem('dshop_guest_session', currentSessionId);
        }
        setSessionId(currentSessionId);

        try {
          const history = await chatService.getGuestHistory(currentSessionId);
          setMessages(history);
          setChatType('AI');
        } catch (guestErr) {
          console.error('Failed to load guest history after auth failure:', guestErr);
        }
      }
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    setLoading(true);
    setInputValue('');

    try {
      if (user) {
        if (chatType === 'STAFF') {
          // STAFF mode: optimistic add, then sync with server to avoid duplicates
          const userMessage: ChatMessage = {
            senderType: 'USER',
            senderName: user.fullName,
            content: text,
            timestamp: new Date().toISOString(),
          };
          setMessages(prev => [...prev, userMessage]);

          await chatService.sendCustomerMessage(text);
          // Reload from server to get authoritative single copy
          await loadChatHistory(user, 'STAFF');
          messageApi.info(CHAT_WIDGET_TEXTS.sentToStaff);
        } else {
          // AI mode: optimistic add user message, then append AI reply
          const userMessage: ChatMessage = {
            senderType: 'USER',
            senderName: user.fullName,
            content: text,
            timestamp: new Date().toISOString(),
          };
          setMessages(prev => [...prev, userMessage]);

          const reply = await chatService.sendCustomerMessage(text);
          if (reply) {
            setMessages(prev => [...prev, reply]);
          }
        }
      } else {
        // Guest send
        const userMessage: ChatMessage = {
          senderType: 'USER',
          senderName: CHAT_WIDGET_TEXTS.guestSenderName,
          content: text,
          timestamp: new Date().toISOString(),
        };
        setMessages(prev => [...prev, userMessage]);

        const reply = await chatService.sendGuestMessage(sessionId, text);
        if (reply) setMessages(prev => [...prev, reply]);
      }
    } catch (error: any) {
      console.error('Send message failed:', error);
      if (error.response?.status === 429) {
        messageApi.error(CHAT_WIDGET_TEXTS.rateLimitError);
      } else {
        messageApi.error(CHAT_WIDGET_TEXTS.sendError);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRequestStaff = async () => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    try {
      setLoading(true);
      await chatService.requestStaff();
      messageApi.success(CHAT_WIDGET_TEXTS.requestStaffSuccess);
      await loadChatHistory(user, 'STAFF'); // force STAFF mode, skip auto-detect
    } catch (error) {
      messageApi.error(CHAT_WIDGET_TEXTS.requestStaffError);
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchToAI = async () => {
    if (!user) return;
    try {
      setLoading(true);
      await chatService.switchToAI();
      messageApi.success(CHAT_WIDGET_TEXTS.switchToAiSuccess);
      await loadChatHistory(user, 'AI'); // force AI mode, skip auto-detect
    } catch (error) {
      messageApi.error(CHAT_WIDGET_TEXTS.switchToAiError);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (user) return; // Customer can't clear DB history from here
    try {
      await chatService.clearGuestSession(sessionId);
      setMessages([]);
      messageApi.success(CHAT_WIDGET_TEXTS.clearHistorySuccess);
    } catch (error) {
      messageApi.error(CHAT_WIDGET_TEXTS.clearHistoryError);
    }
  };

  const handleAddToCart = async (productId: number, productName: string) => {
    if (!user) {
      messageApi.warning(CHAT_WIDGET_TEXTS.loginRequiredCart);
      return;
    }
    try {
      await cartService.addToCart(productId, 1);
      messageApi.success(`${CHAT_WIDGET_TEXTS.cartAddSuccess} (${productName})`);
      // Dispatch cart update event
      window.dispatchEvent(new Event('pharmaflow_cart_change'));
    } catch (error) {
      messageApi.error(CHAT_WIDGET_TEXTS.cartAddError);
    }
  };

  const formatMessageContent = (text: string) => {
    if (!text) return '';
    return text.split('\n').map((line, i) => {
      let content = line;
      const isBullet = content.trim().startsWith('- ') || content.trim().startsWith('* ');
      if (isBullet) {
        content = content.replace(/^[-*]\s+/, '');
      }

      // Format bold text
      const parts = content.split('**');
      const processedLine = parts.map((part, index) => {
        if (index % 2 === 1) {
          return <strong key={index} className="font-bold text-primary-600 dark:text-primary-400">{part}</strong>;
        }
        return part;
      });

      if (isBullet) {
        return (
          <div key={i} className="flex items-start gap-2 my-1 pl-2">
            <span className="w-1.5 h-1.5 mt-2 rounded-full bg-primary shrink-0" />
            <span className="flex-1">{processedLine}</span>
          </div>
        );
      }

      return <p key={i} className="my-1 leading-relaxed">{processedLine}</p>;
    });
  };

  // Không hiển thị khung chat ở trang Admin hoặc khi người dùng đăng nhập là Admin/Staff
  const isAdminPage = pathname?.startsWith('/admin');
  const isAdminOrStaff = user?.role === 'admin' || user?.role === 'staff';

  if (isAdminPage || isAdminOrStaff) {
    return null;
  }

  return (
    <>
      {contextHolder}

      {/* Floating Chat Trigger Button */}
      <div 
        className={`fixed bottom-6 z-[90] flex items-center justify-center transition-all duration-300 ${
          isOpen ? 'right-6 hidden sm:flex' : 'right-6 flex'
        }`}
      >
        {/* Pulse Glowing Effect */}
        <div className="absolute inset-0 rounded-full bg-chat-btn-from/20 animate-ping opacity-75 pointer-events-none" />
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="h-14 px-5 rounded-full bg-gradient-to-tr from-chat-btn-from via-chat-btn-via to-chat-btn-to hover:scale-110 active:scale-95 transition-all duration-300 border-0 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl relative cursor-pointer outline-none text-white font-extrabold text-sm tracking-wide"
        >
          {isOpen ? (
            <>
              <X className="w-5 h-5 text-white" />
              <span>{CHAT_WIDGET_TEXTS.triggerLabelOpen}</span>
            </>
          ) : (
            <>
              <div className="relative flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
                <Sparkles className="absolute -top-1.5 -right-1.5 w-3 h-3 text-yellow-200 animate-pulse" />
              </div>
              <span>{CHAT_WIDGET_TEXTS.triggerLabelClosed}</span>
            </>
          )}
        </button>
      </div>

      {/* Glassmorphic Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-6 right-4 sm:right-36 w-[calc(100%-32px)] sm:w-[400px] h-[550px] bg-white/85 backdrop-blur-md border border-outline-variant rounded-2xl shadow-2xl flex flex-col z-[90] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">

          {/* Header */}
          <div className="bg-gradient-to-tr from-primary via-primary-container to-secondary p-4 text-white flex items-center justify-between shadow-md relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute -top-10 -left-10 w-24 h-24 rounded-full bg-white/5 blur-lg pointer-events-none" />
            <div className="absolute -bottom-10 -right-10 w-24 h-24 rounded-full bg-white/5 blur-lg pointer-events-none" />

            <div className="flex items-center gap-3 relative z-10">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center border border-white/30 shadow-sm">
                <Sparkles className="w-5 h-5 text-white animate-spin-slow" />
              </div>
              <div className="flex flex-col">
                <h3 className="font-bold text-sm leading-none flex items-center gap-1.5">
                  {CHAT_WIDGET_TEXTS.title}
                  <span className="w-2.5 h-2.5 rounded-full bg-green-400 border border-white/50 animate-ping" />
                </h3>
                <span className="text-[11px] text-white/80 mt-1">
                  {chatType === 'AI' ? CHAT_WIDGET_TEXTS.aiSubtitle : CHAT_WIDGET_TEXTS.staffSubtitle}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 relative z-10">
              {/* Clear History Button for Guest */}
              {!user && messages.length > 0 && (
                <button
                  onClick={handleClearHistory}
                  className="p-1.5 hover:bg-white/10 rounded-lg transition-colors duration-200 text-white/80 hover:text-white"
                  title={CHAT_WIDGET_TEXTS.clearHistoryTooltip}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}

              {/* Mode toggle for authenticated users */}
              {user && (
                <div className="flex items-center bg-white/10 border border-white/15 rounded-xl overflow-hidden">
                  <button
                    onClick={chatType === 'STAFF' ? handleSwitchToAI : undefined}
                    disabled={loading || chatType === 'AI'}
                    title="Trò chuyện với AI"
                    className={`flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold transition-all duration-200 ${
                      chatType === 'AI'
                        ? 'bg-white text-primary'
                        : 'text-white/70 hover:text-white hover:bg-white/10 cursor-pointer'
                    }`}
                  >
                    <Bot className="w-3.5 h-3.5" />
                    <span>AI</span>
                  </button>
                  <button
                    onClick={chatType === 'AI' ? handleRequestStaff : undefined}
                    disabled={loading || chatType === 'STAFF'}
                    title="Kết nối Dược sĩ"
                    className={`flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold transition-all duration-200 ${
                      chatType === 'STAFF'
                        ? 'bg-white text-secondary'
                        : 'text-white/70 hover:text-white hover:bg-white/10 cursor-pointer'
                    }`}
                  >
                    <Headphones className="w-3.5 h-3.5" />
                    <span>Dược sĩ</span>
                  </button>
                </div>
              )}

              {/* Guest: Request Staff Button */}
              {!user && chatType === 'AI' && (
                <button
                  onClick={handleRequestStaff}
                  className="flex items-center gap-1 text-xs bg-white/20 border border-white/10 hover:bg-white/30 px-2 py-1 rounded-lg transition-all duration-200 font-semibold"
                  title={CHAT_WIDGET_TEXTS.requestStaffTooltip}
                >
                  <Headphones className="w-3.5 h-3.5" />
                  <span>{CHAT_WIDGET_TEXTS.staffLabel}</span>
                </button>
              )}

              {/* Close Button */}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:bg-white/10 rounded-lg transition-colors duration-200 text-white/80 hover:text-white"
                title={CHAT_WIDGET_TEXTS.closeTooltip}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Guidelines Banner */}
          <div className="bg-primary-container/10 px-4 py-2 border-b border-outline-variant flex items-center gap-2 text-[11px] text-primary font-bold shadow-inner">
            <Info className="w-3.5 h-3.5 text-primary shrink-0" />
            <span>{CHAT_WIDGET_TEXTS.disclaimer}</span>
          </div>

          {/* Message List Area */}
          <div className="flex-1 p-4 overflow-y-auto bg-surface-container-lowest/20 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-on-surface-variant">
                <Sparkles className="w-10 h-10 text-primary/40 mb-3 animate-bounce" />
                <h4 className="font-bold text-sm text-on-surface">{CHAT_WIDGET_TEXTS.welcomeTitle}</h4>
                <p className="text-xs mt-1 max-w-[240px] leading-relaxed">
                  {CHAT_WIDGET_TEXTS.welcomeSubtitle}
                </p>
                <div className="mt-4 flex flex-col gap-2 w-full max-w-[240px]">
                  {CHAT_WIDGET_TEXTS.suggestionChips.map((chip, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(chip)}
                      className="text-xs bg-surface border border-outline-variant hover:border-primary hover:bg-primary-container/20 text-left px-3.5 py-2.5 rounded-xl transition-all duration-200 text-on-surface truncate font-semibold shadow-sm cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, index) => {
                  const isUser = msg.senderType === 'USER';
                  const isAi = msg.senderType === 'AI';
                  const isStaff = msg.senderType === 'STAFF';

                  return (
                    <div key={index} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                      {/* Bubble */}
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${isUser
                          ? 'bg-gradient-to-tr from-primary to-primary-container text-white rounded-tr-none border border-primary/10'
                          : isStaff
                            ? 'bg-secondary-container text-on-secondary-container border border-secondary-fixed/30 rounded-tl-none font-medium'
                            : 'bg-white text-on-surface border border-outline-variant rounded-tl-none'
                          }`}
                      >
                        {!isUser && (
                          <span className={`text-[10px] block font-bold mb-1 ${isStaff ? 'text-secondary' : 'text-primary'}`}>
                            {msg.senderName}
                          </span>
                        )}
                        <div className="space-y-1">{formatMessageContent(msg.content)}</div>
                      </div>

                      {/* Attached Product Card (RAG Feature) */}
                      {/* Attached Product Card (Premium Layout) */}
                      {msg.productId && (
                        <div className="mt-2 w-[250px] bg-white border border-outline-variant rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-200 text-left">
                          {/* Image and SKU area */}
                          <div className="h-32 bg-surface-container-low flex items-center justify-center overflow-hidden border-b border-outline-variant relative">
                            <img
                              src={msg.productImage || '/assets/logo.png'} 
                              alt={msg.productName}
                              className="object-cover h-full w-full"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = '/assets/logo.png';
                              }}
                            />
                            {msg.productSku && (
                              <span className="absolute top-2 left-2 bg-on-surface/85 backdrop-blur-sm text-white px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider">
                                SKU: {msg.productSku}
                              </span>
                            )}
                          </div>
                          <div className="p-3">
                            <div className="font-bold text-xs text-on-surface line-clamp-2 min-h-[32px] leading-tight">{msg.productName}</div>
                            <div className="text-primary font-black text-sm mt-1.5">
                              {msg.productPrice ? msg.productPrice.toLocaleString('vi-VN') : '0'} VND
                            </div>
                            <div className="flex gap-2 mt-3">
                              <Link href={`/product/${msg.productSlug}`} className="flex-1">
                                <Button size="small" className="w-full text-[11px] font-bold h-8">
                                  {CHAT_WIDGET_TEXTS.btnDetail}
                                </Button>
                              </Link>
                              <Button
                                type="primary"
                                size="small"
                                icon={<ShoppingCart className="w-3.5 h-3.5" />}
                                onClick={() => handleAddToCart(msg.productId!, msg.productName!)}
                                className="bg-primary flex items-center justify-center border-0 w-8 h-8 rounded-lg shrink-0"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                {loading && (
                  <div className="flex items-center gap-2 text-on-surface-variant text-xs pl-2">
                    <Loader className="w-4 h-4 animate-spin text-primary" />
                    <span>{CHAT_WIDGET_TEXTS.loadingText}</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Quick suggestions if chat has messages */}
          {messages.length > 0 && chatType === 'AI' && (
            <div className="px-4 py-2 border-t border-outline-variant bg-surface-container-low flex gap-2 overflow-x-auto scrollbar-hide shrink-0">
              {CHAT_WIDGET_TEXTS.suggestionChips.slice(0, 3).map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(chip)}
                  className="text-[11px] whitespace-nowrap bg-white border border-outline-variant hover:border-primary px-3 py-1.5 rounded-full transition-all duration-200 text-on-surface-variant font-medium cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {/* Footer Input Area */}
          <div className="p-3 border-t border-outline-variant bg-surface flex items-center gap-2">
            <Input
              placeholder={
                chatType === 'AI'
                  ? CHAT_WIDGET_TEXTS.placeholderAi
                  : CHAT_WIDGET_TEXTS.placeholderStaff
              }
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onPressEnter={() => handleSendMessage(inputValue)}
              className="rounded-xl border-outline focus:border-primary text-sm h-10 flex-1"
              disabled={loading}
              maxLength={2000}
            />
            <Button
              type="primary"
              shape="circle"
              onClick={() => handleSendMessage(inputValue)}
              disabled={!inputValue.trim() || loading}
              className="bg-primary flex items-center justify-center w-10 h-10 shrink-0 border-0"
              icon={<Send className="w-4 h-4 text-white" />}
            />
          </div>
        </div>
      )}
      {/* Auth Requirement Modal */}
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
          }
        }}
        modalRender={() => (
          <div className="premium-auth-modal-content flex flex-col rounded-2xl overflow-hidden bg-surface border border-outline-variant shadow-2xl">
            {/* Header với Gradient rực rỡ và hình minh họa */}
            <div className="relative bg-gradient-to-tr from-primary to-secondary p-8 text-white flex flex-col items-center text-center overflow-hidden">
              {/* Nút đóng góc trên bên phải */}
              <button
                onClick={() => setIsAuthModalOpen(false)}
                className="absolute top-4 right-4 p-1 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-colors duration-200"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Họa tiết tròn phát sáng mờ ảo phía sau */}
              <div className="absolute -top-12 -left-12 w-32 h-32 rounded-full bg-white/10 blur-xl" />
              <div className="absolute -bottom-12 -right-12 w-32 h-32 rounded-full bg-white/10 blur-xl" />

              {/* Biểu tượng Login với vòng tròn phát sáng kép */}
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

            {/* Body chứa nội dung và nút bấm */}
            <div className="p-6 flex flex-col items-center text-center bg-surface">
              <p className="text-sm font-semibold text-on-surface-variant leading-relaxed mb-6">
                {AUTH_MODAL_TEXTS.body}
              </p>

              <div className="flex flex-col gap-2.5 w-full">
                <Link href="/login" className="w-full">
                  <Button
                    type="primary"
                    className="w-full h-12 rounded-xl bg-gradient-to-r from-primary to-secondary hover:from-primary/95 hover:to-secondary/95 border-0 font-extrabold text-white text-sm shadow-md hover:scale-[1.01] active:scale-95 transition-all duration-200 flex items-center justify-center gap-2"
                    onClick={() => setIsAuthModalOpen(false)}
                  >
                    <LogIn className="w-4 h-4" />
                    <span>{AUTH_MODAL_TEXTS.loginButton}</span>
                  </Button>
                </Link>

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
