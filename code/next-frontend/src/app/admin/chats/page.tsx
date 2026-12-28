'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { chatService, ConversationInfo, ChatMessage } from '@/services/chat-service';
import { message } from 'antd';
import { ConversationList, AdminChatTab } from '@/components/admin/chats/conversation-list';
import { ChatArea } from '@/components/admin/chats/chat-area';
import { APP_TEXT } from '@/constants/text';

export default function AdminChatsPage() {
  const [conversations, setConversations] = useState<ConversationInfo[]>([]);
  const [selectedConv, setSelectedConv] = useState<ConversationInfo | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loadingChat, setLoadingChat] = useState(false);
  const [sending, setSending] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminChatTab>('pending');

  const [messageApi, contextHolder] = message.useMessage();

  const selectedConvRef = React.useRef<ConversationInfo | null>(null);
  selectedConvRef.current = selectedConv;

  const filteredConversations = conversations.filter((c) => {
    if (activeTab === 'pending') return c.status === 'PENDING';
    if (activeTab === 'active') return c.status === 'ACTIVE';
    return c.status === 'CLOSED';
  });

  const loadConversations = useCallback(async () => {
    try {
      const list = await chatService.getConversationsForStaff();
      setConversations(list);

      const currentSelected = selectedConvRef.current;
      if (currentSelected) {
        const updated = list.find((c) => c.id === currentSelected.id);
        if (updated) {
          setSelectedConv(updated);
        }
      }
      return list;
    } catch (error) {
      console.error('Failed to load conversations:', error);
      return [];
    }
  }, []);

  useEffect(() => {
    loadConversations();

    const interval = setInterval(() => {
      if (document.hidden) return;
      loadConversations();
    }, 5000);

    return () => clearInterval(interval);
  }, [loadConversations]);

  const loadMessages = useCallback(async (convId: number, showLoading = true) => {
    if (showLoading) setLoadingChat(true);
    try {
      const history = await chatService.getConversationMessages(convId);
      setMessages(history);
    } catch (error) {
      console.error('Failed to load messages:', error);
    } finally {
      if (showLoading) setLoadingChat(false);
    }
  }, []);

  // Poll for new messages every 3 seconds if an open conversation is selected
  useEffect(() => {
    if (!selectedConv) return;

    loadMessages(selectedConv.id, false);

    if (selectedConv.status === 'CLOSED') return;

    const interval = setInterval(() => {
      if (document.hidden) return;
      loadMessages(selectedConv.id, false);
    }, 3000);

    return () => clearInterval(interval);
  }, [selectedConv, loadMessages]);

  const handleSelectConversation = (conv: ConversationInfo) => {
    setSelectedConv(conv);
    loadMessages(conv.id, true);
  };

  const handleAssign = async (conv: ConversationInfo) => {
    setLoadingChat(true);
    try {
      await chatService.assignConversation(conv.id);
      messageApi.success(APP_TEXT.ADMIN_CHATS.MSG_ASSIGN_SUCCESS);
      const updatedList = await loadConversations();
      const updatedConv = updatedList.find((c) => c.id === conv.id);
      setActiveTab('active');
      if (updatedConv) {
        setSelectedConv(updatedConv);
      }
      await loadMessages(conv.id, false);
    } catch (error: any) {
      const errMsg = error?.response?.data?.message || APP_TEXT.ADMIN_CHATS.MSG_ASSIGN_ERROR;
      messageApi.error(errMsg);
    } finally {
      setLoadingChat(false);
    }
  };

  const handleSendMessage = async () => {
    if (!selectedConv || !inputValue.trim() || sending) return;
    setSending(true);
    const content = inputValue;
    setInputValue('');

    try {
      const reply = await chatService.sendStaffMessage(selectedConv.id, content);
      setMessages((prev) => [...prev, reply]);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === selectedConv.id
            ? { ...c, lastMessage: content, lastMessageTime: new Date().toISOString() }
            : c
        )
      );
    } catch (error: any) {
      const errMsg = error?.response?.data?.message || APP_TEXT.ADMIN_CHATS.MSG_SEND_ERROR;
      messageApi.error(errMsg);
    } finally {
      setSending(false);
    }
  };

  const handleCloseConversation = async (conv: ConversationInfo) => {
    setLoadingChat(true);
    try {
      await chatService.closeConversation(conv.id);
      messageApi.success(APP_TEXT.ADMIN_CHATS.MSG_CLOSE_SUCCESS);
      setSelectedConv(null);
      setMessages([]);
      await loadConversations();
    } catch (error: any) {
      const errMsg = error?.response?.data?.message || APP_TEXT.ADMIN_CHATS.MSG_CLOSE_ERROR;
      messageApi.error(errMsg);
    } finally {
      setLoadingChat(false);
    }
  };

  const formatTime = (timeStr?: string) => {
    if (!timeStr) return '';
    try {
      const date = new Date(timeStr);
      if (isNaN(date.getTime())) return '';
      return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div className="flex-1 flex h-[calc(100vh-64px)] lg:h-screen bg-surface-container-low text-on-surface font-sans overflow-hidden">
      {contextHolder}

      {/* LEFT COLUMN: Conversation List */}
      <div className={`${selectedConv ? 'hidden lg:flex' : 'flex'} w-full lg:w-auto shrink-0 h-full`}>
        <ConversationList
          conversations={conversations}
          filteredConversations={filteredConversations}
          selectedConv={selectedConv}
          activeTab={activeTab}
          onSelectConversation={handleSelectConversation}
          onTabChange={(tab) => {
            setActiveTab(tab);
            setSelectedConv(null);
            setMessages([]);
          }}
          formatTime={formatTime}
        />
      </div>

      {/* RIGHT COLUMN: Chat Area */}
      <div className={`${!selectedConv ? 'hidden lg:flex' : 'flex'} flex-1 flex-col h-full min-w-0`}>
        <ChatArea
          selectedConv={selectedConv}
          messages={messages}
          inputValue={inputValue}
          onInputChange={setInputValue}
          loadingChat={loadingChat}
          sending={sending}
          onSendMessage={handleSendMessage}
          onAssign={handleAssign}
          onCloseConversation={handleCloseConversation}
          formatTime={formatTime}
          onBack={() => setSelectedConv(null)}
        />
      </div>
    </div>
  );
}
