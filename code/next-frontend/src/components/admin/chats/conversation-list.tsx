'use client';

import React from 'react';
import { Avatar, Tag, Tabs } from 'antd';
import { Headphones, ChevronRight, Clock, MessageSquare, Sparkles } from 'lucide-react';
import { ConversationInfo } from '@/services/chat-service';
import { APP_TEXT } from '@/constants/text';

export interface ConversationListProps {
  conversations: ConversationInfo[];
  filteredConversations: ConversationInfo[];
  selectedConv: ConversationInfo | null;
  activeTab: 'need-consult' | 'finished-or-ai';
  onSelectConversation: (conv: ConversationInfo) => void;
  onTabChange: (tab: 'need-consult' | 'finished-or-ai') => void;
  formatTime: (timeStr?: string) => string;
}

export const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  filteredConversations,
  selectedConv,
  activeTab,
  onSelectConversation,
  onTabChange,
  formatTime,
}) => {
  return (
    <div className="w-[320px] sm:w-[380px] border-r border-outline-variant/60 bg-surface flex flex-col h-full flex-shrink-0 shadow-lg relative z-20">
      {/* Header with soft gradient and blur */}
      <div className="p-5 border-b border-outline-variant/50 flex items-center justify-between bg-gradient-to-r from-surface-container-low/80 to-surface">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-inner">
            <MessageSquare className="w-4 h-4 text-primary animate-pulse" />
          </div>
          <div className="flex flex-col">
            <h2 className="font-extrabold text-sm text-on-surface tracking-tight leading-none">
              {APP_TEXT.ADMIN_CHATS.TITLE}
            </h2>
            <span className="text-[10px] text-on-surface-variant mt-1 font-semibold">DShop Workspace</span>
          </div>
        </div>
        <Tag 
          color="blue" 
          className="font-extrabold text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md border-primary/20 bg-primary/5 text-primary"
        >
          {filteredConversations.length} {APP_TEXT.ADMIN_CHATS.COUNT_UNIT}
        </Tag>
      </div>

      {/* Tabs Selector custom styled as Capsule Pills */}
      <div className="px-4 pt-3 pb-2 bg-gradient-to-b from-surface to-surface-container-low/20">
        <div className="flex bg-surface-container p-1 rounded-xl border border-outline-variant/30">
          <button
            onClick={() => onTabChange('need-consult')}
            className={`flex-1 py-2 px-1 rounded-lg text-center text-xs font-black transition-all duration-300 cursor-pointer ${
              activeTab === 'need-consult'
                ? 'bg-white text-primary shadow-md border-0'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-white/50 border-0'
            }`}
          >
            {APP_TEXT.ADMIN_CHATS.TAB_NEED_CONSULT}
            <span className={`ml-1.5 px-1.5 py-0.5 rounded-md text-[9px] font-bold ${
              activeTab === 'need-consult' ? 'bg-primary/10 text-primary' : 'bg-outline-variant/40 text-on-surface-variant'
            }`}>
              {conversations.filter(c => c.type === 'STAFF').length}
            </span>
          </button>
          <button
            onClick={() => onTabChange('finished-or-ai')}
            className={`flex-1 py-2 px-1 rounded-lg text-center text-xs font-black transition-all duration-300 cursor-pointer ${
              activeTab === 'finished-or-ai'
                ? 'bg-white text-primary shadow-md border-0'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-white/50 border-0'
            }`}
          >
            {APP_TEXT.ADMIN_CHATS.TAB_FINISHED_OR_AI}
            <span className={`ml-1.5 px-1.5 py-0.5 rounded-md text-[9px] font-bold ${
              activeTab === 'finished-or-ai' ? 'bg-primary/10 text-primary' : 'bg-outline-variant/40 text-on-surface-variant'
            }`}>
              {conversations.filter(c => c.type === 'AI').length}
            </span>
          </button>
        </div>
      </div>

      {/* List items with premium cards & active glow */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2 bg-gradient-to-b from-surface/20 to-surface-container-low/10">
        {filteredConversations.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center p-8 text-center text-on-surface-variant animate-in fade-in duration-500">
            <div className="w-16 h-16 rounded-full bg-surface-container-high/40 flex items-center justify-center mb-4">
              <Clock className="w-7 h-7 text-outline/80 animate-pulse" />
            </div>
            <div className="text-sm font-extrabold text-on-surface">{APP_TEXT.ADMIN_CHATS.EMPTY_TITLE}</div>
            <div className="text-[11px] mt-1 text-on-surface-variant/80">{APP_TEXT.ADMIN_CHATS.EMPTY_SUBTITLE}</div>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredConversations.map((conv) => {
              const isSelected = selectedConv?.id === conv.id;
              return (
                <div
                  key={conv.id}
                  onClick={() => onSelectConversation(conv)}
                  className={`p-3.5 flex flex-col items-stretch gap-2.5 cursor-pointer rounded-2xl border transition-all duration-300 relative shadow-sm ${
                    isSelected 
                      ? 'bg-primary/5 border-primary/50 ring-1 ring-primary/20 shadow-md translate-x-1' 
                      : 'bg-white border-outline-variant/30 hover:border-primary/30 hover:shadow-md hover:translate-x-0.5'
                  }`}
                >
                  {/* Left accent bar on selection */}
                  {isSelected && (
                    <div className="absolute left-0 top-3 bottom-3 w-1.5 rounded-r-md bg-gradient-to-b from-primary to-primary-container" />
                  )}

                  <div className="flex justify-between items-start w-full">
                    <div className="flex items-center gap-2.5">
                      <Avatar 
                        className="bg-gradient-to-tr from-primary/10 to-primary/20 text-primary border border-primary/30 font-extrabold shrink-0 shadow-inner" 
                        size="small"
                      >
                        {conv.customerName.charAt(0).toUpperCase()}
                      </Avatar>
                      <span className="font-extrabold text-sm text-on-surface truncate max-w-[160px]">
                        {conv.customerName}
                      </span>
                    </div>
                    <span className="text-[9px] text-on-surface-variant font-bold bg-surface-container px-2 py-0.5 rounded-full">
                      {formatTime(conv.lastMessageTime)}
                    </span>
                  </div>

                  <div className="text-xs text-on-surface-variant/90 truncate pl-8 w-full text-left font-medium">
                    {conv.lastMessage || 'Chưa có tin nhắn'}
                  </div>

                  <div className="flex justify-between items-center mt-1 pl-8 w-full">
                    <div>
                      {conv.assignedStaffName ? (
                        <span className="text-[10px] text-on-surface-variant font-extrabold flex items-center gap-1.5 bg-surface-container/60 px-2 py-0.5 rounded-md">
                          <Headphones className="w-3 h-3 text-secondary animate-bounce" />
                          <span>{conv.isAssignedToMe ? APP_TEXT.ADMIN_CHATS.SENDER_ME : conv.assignedStaffName}</span>
                        </span>
                      ) : conv.type === 'STAFF' ? (
                        <span className="text-[10px] text-red-600 font-extrabold flex items-center gap-1.5 bg-red-50 border border-red-100 px-2 py-0.5 rounded-md animate-pulse">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                          <span>{APP_TEXT.ADMIN_CHATS.STATUS_PENDING}</span>
                        </span>
                      ) : (
                        <span className="text-[10px] text-primary font-extrabold flex items-center gap-1 bg-primary/5 border border-primary/10 px-2 py-0.5 rounded-md">
                          <Sparkles className="w-3 h-3 text-primary animate-spin-slow" />
                          <span>{APP_TEXT.ADMIN_CHATS.STATUS_AI_ONLY}</span>
                        </span>
                      )}
                    </div>

                    <ChevronRight className="w-4 h-4 text-outline-variant hover:text-primary transition-colors" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
