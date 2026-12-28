'use client';

import React, { useRef, useEffect } from 'react';
import { Button, Input, Avatar, Spin } from 'antd';
import { Send, CheckCircle2, Headphones, ArrowLeft, Lock } from 'lucide-react';
import { ConversationInfo, ChatMessage } from '@/services/chat-service';
import { APP_TEXT } from '@/constants/text';

export interface ChatAreaProps {
  selectedConv: ConversationInfo | null;
  messages: ChatMessage[];
  inputValue: string;
  onInputChange: (val: string) => void;
  loadingChat: boolean;
  sending: boolean;
  onSendMessage: () => void;
  onAssign: (conv: ConversationInfo) => void;
  onCloseConversation: (conv: ConversationInfo) => void;
  formatTime: (timeStr?: string) => string;
  onBack?: () => void;
}

export const ChatArea: React.FC<ChatAreaProps> = ({
  selectedConv,
  messages,
  inputValue,
  onInputChange,
  loadingChat,
  sending,
  onSendMessage,
  onAssign,
  onCloseConversation,
  formatTime,
  onBack,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const prevConvIdRef = useRef<number | null>(null);
  const prevMessagesLengthRef = useRef<number>(0);
  const shouldScrollToBottomRef = useRef<boolean>(false);

  if (selectedConv && prevConvIdRef.current !== selectedConv.id) {
    shouldScrollToBottomRef.current = true;
    prevConvIdRef.current = selectedConv.id;
  }

  useEffect(() => {
    if (!selectedConv) return;

    const container = scrollContainerRef.current;

    if (shouldScrollToBottomRef.current && !loadingChat && messages.length > 0) {
      if (container) {
        setTimeout(() => {
          container.scrollTop = container.scrollHeight;
          shouldScrollToBottomRef.current = false;
        }, 50);
      }
    } else if (messages.length > prevMessagesLengthRef.current) {
      const lastMessage = messages[messages.length - 1];
      const isMyMessage = lastMessage?.senderType === 'STAFF';
      const isScrollNearBottom = container
        ? container.scrollHeight - container.scrollTop - container.clientHeight <= 200
        : false;

      if (isMyMessage || isScrollNearBottom) {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
    }

    prevMessagesLengthRef.current = messages.length;
  }, [messages, selectedConv, loadingChat]);

  if (!selectedConv) {
    return (
      <div className="flex-1 flex flex-col h-full bg-surface-container-lowest items-center justify-center animate-in fade-in duration-500 p-6 text-center">
        <div className="w-20 h-20 rounded-3xl bg-emerald-500/10 flex items-center justify-center mb-6 shadow-inner border border-emerald-500/15">
          <Headphones className="w-9 h-9 text-emerald-600/60" />
        </div>
        <h3 className="font-extrabold text-base text-on-surface tracking-tight max-w-[280px]">
          {APP_TEXT.ADMIN_CHATS.EMPTY_SELECTED_TITLE}
        </h3>
        <p className="text-xs text-on-surface-variant/85 mt-2 font-medium leading-relaxed max-w-[260px] mx-auto">
          {APP_TEXT.ADMIN_CHATS.EMPTY_SELECTED_SUBTITLE}
        </p>
      </div>
    );
  }

  const isPending = selectedConv.status === 'PENDING';
  const isActive = selectedConv.status === 'ACTIVE';
  const isClosed = selectedConv.status === 'CLOSED';

  return (
    <div className="flex-1 flex flex-col h-full bg-surface-container-lowest relative z-10 animate-in fade-in duration-300">
      {/* Header */}
      <div className="p-4 border-b border-outline-variant/60 bg-white/95 backdrop-blur-md flex items-center justify-between shadow-sm relative z-30">
        <div className="flex items-center gap-3">
          {onBack && (
            <Button
              type="text"
              icon={<ArrowLeft className="w-5 h-5 text-on-surface" />}
              onClick={onBack}
              className="lg:hidden flex items-center justify-center p-0 w-8 h-8 rounded-lg hover:bg-surface-container mr-1"
            />
          )}
          <Avatar
            className="bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-black border border-white/20 shadow-md flex items-center justify-center"
            size="large"
          >
            {selectedConv.customerName.charAt(0).toUpperCase()}
          </Avatar>
          <div className="flex flex-col min-w-0">
            <span className="font-extrabold text-xs sm:text-sm xl:text-base leading-none text-on-surface flex items-center gap-1.5 truncate max-w-[140px] sm:max-w-[200px] xl:max-w-none">
              {selectedConv.customerName}
              {isActive && (
                <span className="inline-flex w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-white animate-pulse shrink-0" />
              )}
              {isPending && (
                <span className="inline-flex w-2.5 h-2.5 rounded-full bg-red-500 border-2 border-white animate-pulse shrink-0" />
              )}
            </span>
            <span className="text-[10px] sm:text-xs text-on-surface-variant/90 mt-1 font-medium truncate max-w-[140px] sm:max-w-[200px] xl:max-w-none">
              {selectedConv.customerEmail}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isPending ? (
            <Button
              type="primary"
              onClick={() => onAssign(selectedConv)}
              className="!bg-emerald-600 hover:!bg-emerald-700 font-extrabold rounded-xl shadow-md h-9 px-3 sm:px-4 border-0 flex items-center gap-1.5 active:scale-95 transition-all duration-200"
              loading={loadingChat}
            >
              <Headphones className="w-4 h-4" />
              <span className="hidden xl:inline">{APP_TEXT.ADMIN_CHATS.BTN_ASSIGN}</span>
            </Button>
          ) : isActive && selectedConv.isAssignedToMe ? (
            <Button
              type="primary"
              onClick={() => onCloseConversation(selectedConv)}
              className="!bg-error hover:!bg-error/90 !border-error !text-white font-extrabold rounded-xl shadow-md h-9 px-3 sm:px-4 flex items-center gap-1.5 active:scale-95 transition-all duration-200"
              loading={loadingChat}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span className="hidden xl:inline">{APP_TEXT.ADMIN_CHATS.BTN_CLOSE}</span>
            </Button>
          ) : isActive ? (
            <span className="text-[10px] sm:text-xs text-on-secondary-container font-extrabold border border-secondary-fixed/20 px-2.5 py-1.5 rounded-xl bg-secondary-container/20 max-w-[140px] sm:max-w-[200px] xl:max-w-none truncate">
              {APP_TEXT.ADMIN_CHATS.STATUS_ASSIGNED_BY} {selectedConv.assignedStaffName}
            </span>
          ) : (
            <span className="text-[10px] sm:text-xs text-on-surface-variant font-extrabold border border-outline-variant/50 px-2.5 py-1.5 rounded-xl bg-surface-container flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              <span>
                {selectedConv.assignedStaffName
                  ? `${APP_TEXT.ADMIN_CHATS.STATUS_HANDLED_BY} ${selectedConv.assignedStaffName}`
                  : APP_TEXT.ADMIN_CHATS.STATUS_CLOSED}
              </span>
            </span>
          )}
        </div>
      </div>

      {/* Message List */}
      <div
        ref={scrollContainerRef}
        className="flex-1 p-6 overflow-y-auto bg-gradient-to-b from-surface-container-low/10 to-surface-container-lowest"
      >
        {loadingChat ? (
          <div className="h-full flex items-center justify-center">
            <Spin size="large" description={APP_TEXT.ADMIN_CHATS.LOADING_CHAT} />
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-4">
            {messages.map((msg, index) => {
              if (msg.senderType === 'SYSTEM') {
                return (
                  <div key={index} className="flex flex-col items-center my-3">
                    <span className="text-[11px] text-teal-800 bg-teal-50 border border-teal-200/70 px-3.5 py-1 rounded-full font-semibold text-center max-w-[85%]">
                      {msg.content}
                    </span>
                    {msg.timestamp && (
                      <span className="text-[9px] text-on-surface-variant font-semibold mt-1">
                        {formatTime(msg.timestamp)}
                      </span>
                    )}
                  </div>
                );
              }

              const isStaffSender = msg.senderType === 'STAFF';

              return (
                <div
                  key={index}
                  className="flex flex-col items-stretch my-2 w-full animate-in fade-in slide-in-from-bottom-2 duration-300"
                >
                  <div className={`flex flex-col w-full ${isStaffSender ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[70%] rounded-2xl px-4 py-3 text-sm shadow-sm leading-relaxed ${isStaffSender
                          ? 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white rounded-tr-none border border-emerald-500/20 shadow-md'
                          : 'bg-white border border-outline-variant/40 rounded-tl-none text-on-surface shadow-sm'
                        }`}
                    >
                      <span
                        className={`text-[10px] block font-extrabold mb-1 tracking-wide text-left ${isStaffSender ? 'text-white/85' : 'text-primary'
                          }`}
                      >
                        {msg.senderName || 'Khách hàng'}
                      </span>
                      <p className="whitespace-pre-wrap text-left">{msg.content}</p>
                    </div>

                    {/* Attached Product Card */}
                    {msg.productId && (
                      <div className="mt-3 w-[260px] bg-white border border-outline-variant/50 rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 hover:scale-[1.01] text-left">
                        <div className="h-32 bg-surface-container-low flex items-center justify-center overflow-hidden border-b border-outline-variant/40 relative">
                          <img
                            src={msg.productImage || '/img/logo.png'}
                            alt={msg.productName}
                            className="object-cover h-full w-full"
                            onError={(e) => {
                              const img = e.currentTarget;
                              if (!img.dataset.fallback) {
                                img.dataset.fallback = 'true';
                                img.src = '/img/logo.png';
                              }
                            }}
                          />
                          {msg.productSku && (
                            <span className="absolute top-2 left-2 bg-on-surface/90 backdrop-blur-sm text-white px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider shadow-sm">
                              SKU: {msg.productSku}
                            </span>
                          )}
                        </div>
                        <div className="p-3.5">
                          <div className="font-bold text-[11px] text-on-surface line-clamp-2 leading-tight min-h-[30px]">
                            {msg.productName}
                          </div>
                          <div className="text-primary font-black text-xs mt-2">
                            {msg.productPrice ? msg.productPrice.toLocaleString('vi-VN') : '0'} VND
                          </div>
                          <div className="mt-3">
                            <a
                              href={`/product/${msg.productSlug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block"
                            >
                              <Button
                                size="small"
                                className="w-full text-[10px] font-extrabold h-8 rounded-lg border-primary/20 hover:border-primary hover:text-primary transition-all duration-200"
                              >
                                {APP_TEXT.ADMIN_CHATS.BTN_VIEW_PRODUCT}
                              </Button>
                            </a>
                          </div>
                        </div>
                      </div>
                    )}

                    <span className="text-[9px] text-on-surface-variant font-bold mt-1.5 px-2 bg-surface-container/30 py-0.5 rounded-full shadow-inner">
                      {msg.timestamp ? formatTime(msg.timestamp) : ''}
                    </span>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Bottom Input / Notice Panel */}
      <div className="p-4 border-t border-outline-variant/60 bg-white/95 backdrop-blur-md relative z-20">
        <div className="max-w-4xl mx-auto">
          {isClosed ? (
            <div className="text-center p-3.5 text-xs text-on-surface-variant bg-surface-container rounded-2xl border border-outline-variant/40 font-semibold shadow-sm">
              {APP_TEXT.ADMIN_CHATS.NOTICE_CLOSED}
            </div>
          ) : isPending ? (
            <div className="text-center p-3.5 text-xs text-on-surface-variant bg-emerald-50/70 rounded-2xl border border-emerald-200/70 font-semibold leading-relaxed shadow-sm">
              Khách hàng đang chờ hỗ trợ. Hãy nhấn{' '}
              <strong
                className="text-emerald-700 cursor-pointer hover:underline mx-1 font-bold"
                onClick={() => onAssign(selectedConv)}
              >
                &ldquo;{APP_TEXT.ADMIN_CHATS.BTN_ASSIGN}&rdquo;
              </strong>{' '}
              để bắt đầu tư vấn trực tiếp.
            </div>
          ) : selectedConv.isAssignedToMe ? (
            <div className="flex items-center gap-3">
              <Input
                placeholder={APP_TEXT.ADMIN_CHATS.PLACEHOLDER_INPUT}
                value={inputValue}
                onChange={(e) => onInputChange(e.target.value)}
                onPressEnter={onSendMessage}
                disabled={sending || loadingChat}
                className="flex-1 rounded-2xl h-11 text-xs border-outline-variant/70 focus:border-emerald-600 shadow-inner bg-surface-container-lowest/80 focus:bg-white transition-all"
                maxLength={2000}
              />
              <Button
                type="primary"
                onClick={onSendMessage}
                disabled={!inputValue.trim() || sending || loadingChat}
                className="!bg-emerald-600 hover:!bg-emerald-700 flex items-center justify-center w-11 h-11 border-0 rounded-2xl active:scale-95 hover:scale-105 transition-all shadow-md shrink-0"
                icon={<Send className="w-4 h-4 text-white" />}
              />
            </div>
          ) : (
            <div className="text-center p-3.5 text-xs text-on-surface-variant bg-surface-container rounded-2xl border border-outline-variant/40 font-semibold shadow-sm">
              {APP_TEXT.ADMIN_CHATS.NOTICE_OTHER_STAFF}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
