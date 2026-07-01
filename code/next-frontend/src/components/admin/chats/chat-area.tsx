'use client';

import React, { useRef, useEffect } from 'react';
import { Button, Input, Avatar, Spin, Empty } from 'antd';
import { Send, CheckCircle2, Sparkles, Headphones, ArrowLeft } from 'lucide-react';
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

  // Set flag when conversation changes
  if (selectedConv && prevConvIdRef.current !== selectedConv.id) {
    shouldScrollToBottomRef.current = true;
    prevConvIdRef.current = selectedConv.id;
  }

  useEffect(() => {
    if (!selectedConv) return;

    const container = scrollContainerRef.current;
    
    // When messages load for the first time in a new conversation, scroll to bottom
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
        ? (container.scrollHeight - container.scrollTop - container.clientHeight <= 200)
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
        <div className="w-20 h-20 rounded-3xl bg-primary/5 flex items-center justify-center mb-6 shadow-inner border border-primary/10">
          <MessageSquareIcon className="w-9 h-9 text-primary/40 animate-pulse" />
        </div>
        <h3 className="font-extrabold text-base text-on-surface tracking-tight max-w-[280px]">
          {APP_TEXT.ADMIN_CHATS.EMPTY_SELECTED_TITLE}
        </h3>
        <p className="text-xs text-on-surface-variant/85 mt-2 font-medium leading-relaxed max-w-[240px] mx-auto">
          {APP_TEXT.ADMIN_CHATS.EMPTY_SELECTED_SUBTITLE}
        </p>
      </div>
    );
  }

  // Self-contained Icon wrapper to avoid type issues
  function MessageSquareIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-surface-container-lowest relative z-10 animate-in fade-in duration-300">
      {/* Header Info with glassmorphism */}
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
            className="bg-gradient-to-tr from-primary to-primary-container text-white font-black border border-white/20 shadow-md flex items-center justify-center" 
            size="large"
          >
            {selectedConv.customerName.charAt(0).toUpperCase()}
          </Avatar>
          <div className="flex flex-col min-w-0">
            <span className="font-extrabold text-xs sm:text-sm xl:text-base leading-none text-on-surface flex items-center gap-1.5 truncate max-w-[110px] sm:max-w-[150px] xl:max-w-none">
              {selectedConv.customerName}
              {selectedConv.type === 'STAFF' && (
                <span className="inline-flex w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-white animate-pulse shrink-0" />
              )}
            </span>
            <span className="text-[10px] sm:text-xs text-on-surface-variant/90 mt-1 font-medium truncate max-w-[100px] sm:max-w-[140px] xl:max-w-none">{selectedConv.customerEmail}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!selectedConv.assignedStaffName ? (
            <Button
              type="primary"
              onClick={() => onAssign(selectedConv)}
              className="bg-primary hover:bg-primary/95 font-extrabold rounded-xl shadow-md h-9 px-3 sm:px-4 border-0 flex items-center gap-1.5 active:scale-95 transition-all duration-200"
              loading={loadingChat}
            >
              <Headphones className="w-4 h-4" />
              <span className="hidden xl:inline">{APP_TEXT.ADMIN_CHATS.BTN_ASSIGN}</span>
            </Button>
          ) : selectedConv.isAssignedToMe ? (
            <Button
              type="primary"
              onClick={() => onCloseConversation(selectedConv)}
              className="!bg-error hover:!bg-error/90 !border-error !text-white font-extrabold rounded-xl shadow-md h-9 px-3 sm:px-4 flex items-center gap-1.5 active:scale-95 transition-all duration-200"
              loading={loadingChat}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span className="hidden xl:inline">{APP_TEXT.ADMIN_CHATS.BTN_CLOSE}</span>
            </Button>
          ) : (
            <span className="text-[10px] sm:text-xs text-on-secondary-container font-extrabold border border-secondary-fixed/20 px-2.5 py-1.5 rounded-xl bg-secondary-container/20 max-w-[100px] sm:max-w-[140px] xl:max-w-none truncate">
              {APP_TEXT.ADMIN_CHATS.STATUS_ASSIGNED_BY} {selectedConv.assignedStaffName}
            </span>
          )}
        </div>
      </div>

      {/* Chat list area */}
      <div ref={scrollContainerRef} className="flex-1 p-6 overflow-y-auto bg-gradient-to-b from-surface-container-low/10 to-surface-container-lowest">
        {loadingChat ? (
          <div className="h-full flex items-center justify-center">
            <Spin size="large" description={APP_TEXT.ADMIN_CHATS.LOADING_CHAT} />
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-4">
            {messages.map((msg, index) => {
              const isStaffSender = msg.senderType === 'STAFF';
              const isAiSender = msg.senderType === 'AI';

              return (
                <div key={index} className="flex flex-col items-stretch my-2 w-full animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div className={`flex flex-col w-full ${isStaffSender ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[70%] rounded-2xl px-4 py-3 text-sm shadow-sm leading-relaxed ${
                        isStaffSender
                          ? 'bg-gradient-to-tr from-primary via-primary/95 to-primary-container text-white rounded-tr-none border border-primary/20 shadow-md'
                          : isAiSender
                          ? 'bg-gradient-to-tr from-teal-50/70 to-emerald-50/60 border border-teal-100/80 text-teal-900 rounded-tl-none italic font-medium'
                          : 'bg-white border border-outline-variant/40 rounded-tl-none text-on-surface shadow-sm'
                      }`}
                    >
                      <span
                        className={`text-[10px] block font-extrabold mb-1 tracking-wide text-left ${
                          isStaffSender
                            ? 'text-white/80'
                            : isAiSender
                            ? 'text-teal-700'
                            : 'text-primary'
                        }`}
                      >
                        {isAiSender ? (
                          <span className="flex items-center gap-1">
                            <Sparkles className="w-3 h-3 text-teal-600 animate-pulse" />
                            <span>{msg.senderName}</span>
                          </span>
                        ) : (
                          msg.senderName || 'Customer'
                        )}
                      </span>
                      <p className="whitespace-pre-wrap text-left">{msg.content}</p>
                    </div>

                    {/* Attached Product Card (Premium styled Card) */}
                    {msg.productId && (
                      <div className="mt-3 w-[260px] bg-white border border-outline-variant/50 rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 hover:scale-[1.01] text-left">
                        <div className="h-32 bg-surface-container-low flex items-center justify-center overflow-hidden border-b border-outline-variant/40 relative">
                          <img
                            src={msg.productImage || '/assets/logo.png'}
                            alt={msg.productName}
                            className="object-cover h-full w-full"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/assets/logo.png';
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
                            <a href={`/product/${msg.productSlug}`} target="_blank" rel="noopener noreferrer" className="block">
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

      {/* Message input panel with floating look */}
      <div className="p-4 border-t border-outline-variant/60 bg-white/95 backdrop-blur-md relative z-20">
        <div className="max-w-4xl mx-auto">
          {selectedConv.type === 'AI' ? (
            <div className="text-center p-3.5 text-xs text-on-surface-variant bg-surface-container rounded-2xl border border-outline-variant/40 font-semibold leading-relaxed shadow-sm">
              {APP_TEXT.ADMIN_CHATS.NOTICE_AI_MODE.split('"')[0]}
              <strong
                className="text-primary cursor-pointer hover:underline mx-1 font-bold"
                onClick={() => onAssign(selectedConv)}
              >
                "{APP_TEXT.ADMIN_CHATS.BTN_ASSIGN}"
              </strong>
              {APP_TEXT.ADMIN_CHATS.NOTICE_AI_MODE.split('"')[2]}
            </div>
          ) : selectedConv.isAssignedToMe ? (
            <div className="flex items-center gap-3">
              <Input
                placeholder={APP_TEXT.ADMIN_CHATS.PLACEHOLDER_INPUT}
                value={inputValue}
                onChange={(e) => onInputChange(e.target.value)}
                onPressEnter={onSendMessage}
                disabled={sending || loadingChat}
                className="flex-1 rounded-2xl h-11 text-xs border-outline-variant/70 focus:border-primary shadow-inner bg-surface-container-lowest/80 focus:bg-white transition-all"
                maxLength={2000}
              />
              <Button
                type="primary"
                onClick={onSendMessage}
                disabled={!inputValue.trim() || sending || loadingChat}
                className="bg-primary flex items-center justify-center w-11 h-11 border-0 rounded-2xl active:scale-95 hover:scale-105 transition-all shadow-md shrink-0"
                icon={<Send className="w-4 h-4 text-white" />}
              />
            </div>
          ) : (
            <div className="text-center p-3.5 text-xs text-on-surface-variant bg-surface-container rounded-2xl border border-outline-variant/40 font-semibold shadow-sm">
              {APP_TEXT.ADMIN_CHATS.NOTICE_ASSIGN_REQUIRED}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
