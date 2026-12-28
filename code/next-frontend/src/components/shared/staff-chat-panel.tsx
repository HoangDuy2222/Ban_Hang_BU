'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Headphones, X, Send, Loader, ShieldCheck, Clock, CheckCircle2 } from 'lucide-react';
import { Button, Input } from 'antd';
import type { MessageInstance } from 'antd/es/message/interface';
import { chatService, ChatMessage, CustomerStaffStatus } from '@/services/chat-service';
import { User } from '@/types/auth';
import { STAFF_CHAT_TEXTS } from '@/constants/chat';
import { formatChatMessageContent, ProductChatCard } from './chat-message-utils';

export interface ProductConsultPayload {
  id: number;
  name: string;
  sku?: string;
  price?: number;
  imageUrl?: string;
}

interface StaffChatPanelProps {
  isOpen: boolean;
  user: User | null;
  pendingProduct: ProductConsultPayload | null;
  onPendingProductHandled: () => void;
  onClose: () => void;
  onAuthExpired: () => void;
  onAddToCart: (productId: number, productName: string) => void;
  messageApi: MessageInstance;
}

export const StaffChatPanel: React.FC<StaffChatPanelProps> = ({
  isOpen,
  user,
  pendingProduct,
  onPendingProductHandled,
  onClose,
  onAuthExpired,
  onAddToCart,
  messageApi,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<CustomerStaffStatus>('IDLE');
  const [assignedStaffName, setAssignedStaffName] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadStaffHistory = useCallback(async () => {
    if (!user) return;
    try {
      const data = await chatService.getCustomerStaffHistory();
      setMessages(data.messages || []);
      setStatus(data.status || 'IDLE');
      setAssignedStaffName(data.assignedStaffName || null);
    } catch (error: any) {
      if (error.response?.status === 429) return;
      console.error('Failed to load staff chat history:', error);
      if (error.response?.status === 401) {
        onAuthExpired();
      }
    }
  }, [user, onAuthExpired]);

  // Initial load when panel opens
  useEffect(() => {
    if (isOpen && user) {
      loadStaffHistory();
    }
  }, [isOpen, user, loadStaffHistory]);

  // Poll every 5s while panel is open to receive pharmacist replies & status updates
  useEffect(() => {
    if (!isOpen || !user) return;

    const interval = setInterval(() => {
      if (document.hidden) return;
      loadStaffHistory();
    }, 5000);

    return () => clearInterval(interval);
  }, [isOpen, user, loadStaffHistory]);

  // Handle product consultation triggered from a product page
  useEffect(() => {
    if (!isOpen || !user || !pendingProduct) return;

    const sendProductConsult = async () => {
      try {
        setSending(true);
        const formattedPrice = pendingProduct.price
          ? pendingProduct.price.toLocaleString('vi-VN') + ' VND'
          : 'Liên hệ';
        const msgContent = `Tôi cần tư vấn về sản phẩm:\n- Tên: ${pendingProduct.name}\n- SKU: ${pendingProduct.sku || 'N/A'}\n- Giá: ${formattedPrice}`;

        await chatService.sendCustomerStaffMessage(msgContent, pendingProduct.id);
        await loadStaffHistory();
        messageApi.success(STAFF_CHAT_TEXTS.productSentSuccess);
      } catch (error) {
        console.error('Failed to send product consultation:', error);
        messageApi.error(STAFF_CHAT_TEXTS.productSendError);
      } finally {
        setSending(false);
        onPendingProductHandled();
      }
    };

    sendProductConsult();
  }, [isOpen, user, pendingProduct, loadStaffHistory, messageApi, onPendingProductHandled]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || sending || !user) return;
    setSending(true);
    setInputValue('');

    const optimisticMsg: ChatMessage = {
      senderType: 'USER',
      senderName: user.fullName,
      content: text,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticMsg]);

    try {
      await chatService.sendCustomerStaffMessage(text);
      await loadStaffHistory();
    } catch (error: any) {
      console.error('Send staff message failed:', error);
      // Roll back optimistic message on failure
      await loadStaffHistory();
      if (error.response?.status === 429) {
        messageApi.error(STAFF_CHAT_TEXTS.rateLimitError);
      } else if (error.response?.status === 401) {
        onAuthExpired();
        messageApi.error(STAFF_CHAT_TEXTS.sendError);
      } else {
        messageApi.error(STAFF_CHAT_TEXTS.sendError);
      }
    } finally {
      setSending(false);
    }
  };

  if (!isOpen || !user) return null;

  const getStatusSubtitle = () => {
    if (status === 'ACTIVE' && assignedStaffName) {
      return `${STAFF_CHAT_TEXTS.subtitleActivePrefix} ${assignedStaffName} ${STAFF_CHAT_TEXTS.subtitleActiveSuffix}`;
    }
    if (status === 'WAITING') {
      return STAFF_CHAT_TEXTS.subtitleWaiting;
    }
    if (status === 'CLOSED') {
      return STAFF_CHAT_TEXTS.subtitleClosed;
    }
    return STAFF_CHAT_TEXTS.subtitleIdle;
  };

  const statusDotClass =
    status === 'ACTIVE'
      ? 'bg-green-300 animate-ping'
      : status === 'WAITING'
      ? 'bg-amber-300 animate-pulse'
      : 'bg-white/70';

  return (
    <div className="fixed bottom-6 right-4 sm:right-40 w-[calc(100%-32px)] sm:w-[400px] h-[560px] bg-white/95 backdrop-blur-md border border-emerald-500/25 rounded-2xl shadow-2xl flex flex-col z-[90] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Header - Distinct Emerald/Teal Pharmacist Theme */}
      <div className="bg-gradient-to-tr from-chat-btn-from via-chat-btn-via to-chat-btn-to p-4 text-white flex items-center justify-between shadow-md relative overflow-hidden">
        <div className="absolute -top-10 -left-10 w-24 h-24 rounded-full bg-white/10 blur-lg pointer-events-none" />
        <div className="absolute -bottom-10 -right-10 w-24 h-24 rounded-full bg-white/10 blur-lg pointer-events-none" />

        <div className="flex items-center gap-3 relative z-10 min-w-0">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center border border-white/30 shadow-sm shrink-0">
            <Headphones className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col min-w-0">
            <h3 className="font-bold text-sm leading-none flex items-center gap-1.5">
              <span>{STAFF_CHAT_TEXTS.title}</span>
              <span className={`w-2 h-2 rounded-full shrink-0 ${statusDotClass}`} />
            </h3>
            <span className="text-[11px] text-white/90 mt-1 truncate">{getStatusSubtitle()}</span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 hover:bg-white/15 rounded-lg transition-colors duration-200 text-white/85 hover:text-white cursor-pointer relative z-10 shrink-0"
          title={STAFF_CHAT_TEXTS.closeTooltip}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Status Banner */}
      <div
        className={`px-4 py-2 border-b flex items-center gap-2 text-[11px] font-semibold ${
          status === 'WAITING'
            ? 'bg-amber-50 border-amber-200/80 text-amber-800'
            : status === 'ACTIVE'
            ? 'bg-emerald-50 border-emerald-200/80 text-emerald-800'
            : 'bg-teal-50/70 border-teal-200/60 text-teal-800'
        }`}
      >
        {status === 'WAITING' ? (
          <Clock className="w-3.5 h-3.5 shrink-0 animate-pulse" />
        ) : status === 'ACTIVE' ? (
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
        )}
        <span>
          {status === 'WAITING'
            ? STAFF_CHAT_TEXTS.bannerWaiting
            : STAFF_CHAT_TEXTS.bannerDefault}
        </span>
      </div>

      {/* Message List */}
      <div className="flex-1 p-4 overflow-y-auto bg-surface-container-lowest/30 space-y-3.5">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-5 text-on-surface-variant">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-3">
              <Headphones className="w-6 h-6 text-emerald-600" />
            </div>
            <h4 className="font-bold text-sm text-on-surface">{STAFF_CHAT_TEXTS.welcomeTitle}</h4>
            <p className="text-xs mt-1 max-w-[260px] leading-relaxed">
              {STAFF_CHAT_TEXTS.welcomeSubtitle}
            </p>
            <div className="mt-4 flex flex-col gap-2 w-full max-w-[260px]">
              {STAFF_CHAT_TEXTS.quickStarters.map((starter, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(starter)}
                  className="text-xs bg-surface border border-outline-variant hover:border-emerald-500 hover:bg-emerald-50/70 text-left px-3.5 py-2.5 rounded-xl transition-all duration-200 text-on-surface truncate font-semibold shadow-sm cursor-pointer"
                >
                  {starter}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, index) => {
              if (msg.senderType === 'SYSTEM') {
                return (
                  <div key={index} className="flex justify-center my-2">
                    <span className="text-[11px] text-teal-800 bg-teal-50 border border-teal-200/70 px-3 py-1 rounded-full text-center font-medium max-w-[90%]">
                      {msg.content}
                    </span>
                  </div>
                );
              }

              const isUser = msg.senderType === 'USER';

              return (
                <div key={index} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                      isUser
                        ? 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white rounded-tr-none border border-emerald-500/20'
                        : 'bg-white text-on-surface border border-emerald-200/80 rounded-tl-none'
                    }`}
                  >
                    {!isUser && (
                      <span className="text-[10px] block font-bold mb-1 text-emerald-700 flex items-center gap-1">
                        <Headphones className="w-3 h-3" />
                        <span>{msg.senderName}</span>
                      </span>
                    )}
                    <div className="space-y-1">{formatChatMessageContent(msg.content)}</div>
                  </div>
                  <ProductChatCard msg={msg} onAddToCart={onAddToCart} />
                </div>
              );
            })}
            {sending && (
              <div className="flex items-center gap-2 text-on-surface-variant text-xs pl-2">
                <Loader className="w-4 h-4 animate-spin text-emerald-600" />
                <span>{STAFF_CHAT_TEXTS.loadingText}</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input Area */}
      <div className="p-3 border-t border-outline-variant bg-surface flex items-center gap-2">
        <Input
          placeholder={STAFF_CHAT_TEXTS.placeholder}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onPressEnter={() => handleSendMessage(inputValue)}
          className="rounded-xl border-outline focus:border-emerald-600 text-sm h-10 flex-1"
          disabled={sending}
          maxLength={2000}
        />
        <Button
          type="primary"
          shape="circle"
          onClick={() => handleSendMessage(inputValue)}
          disabled={!inputValue.trim() || sending}
          className="!bg-emerald-600 hover:!bg-emerald-700 flex items-center justify-center w-10 h-10 shrink-0 border-0"
          icon={<Send className="w-4 h-4 text-white" />}
        />
      </div>
    </div>
  );
};
