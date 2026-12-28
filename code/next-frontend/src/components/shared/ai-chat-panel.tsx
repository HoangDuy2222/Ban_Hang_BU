'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Bot,
  X,
  Send,
  Sparkles,
  Loader,
  Info,
  Headphones,
  SquarePen,
  History,
  MessageSquare,
  Plus,
  Trash2,
} from 'lucide-react';
import { Button, Input } from 'antd';
import type { MessageInstance } from 'antd/es/message/interface';
import { chatService, ChatMessage, CustomerAiConversationSummary } from '@/services/chat-service';
import { User } from '@/types/auth';
import { AI_CHAT_TEXTS } from '@/constants/chat';
import { formatChatMessageContent, ProductChatCard } from './chat-message-utils';

interface AiChatPanelProps {
  isOpen: boolean;
  user: User | null;
  sessionId: string;
  onClose: () => void;
  onSwitchToStaff: () => void;
  onAuthExpired: () => void;
  onAddToCart: (productId: number, productName: string) => void;
  messageApi: MessageInstance;
}

type DeleteConfirmTarget =
  | { type: 'SINGLE'; conversationId: number; title: string }
  | { type: 'CURRENT' }
  | { type: 'ALL' }
  | null;

export const AiChatPanel: React.FC<AiChatPanelProps> = ({
  isOpen,
  user,
  sessionId,
  onClose,
  onSwitchToStaff,
  onAuthExpired,
  onAddToCart,
  messageApi,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversations, setConversations] = useState<CustomerAiConversationSummary[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [creatingNew, setCreatingNew] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DeleteConfirmTarget>(null);
  const [deleting, setDeleting] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const streamAbortRef = useRef<AbortController | null>(null);

  const loadAiConversations = useCallback(async () => {
    if (!user) {
      setConversations([]);
      return [];
    }
    try {
      const list = await chatService.getCustomerAiConversations();
      setConversations(list);
      return list;
    } catch (error: any) {
      if (error.response?.status === 429) return [];
      console.error('Failed to load AI conversations:', error);
      return [];
    }
  }, [user]);

  const loadAiHistory = useCallback(
    async (convId?: number | null) => {
      try {
        if (user) {
          const targetId = convId !== undefined ? convId : activeConversationId;
          const history = await chatService.getCustomerAiHistory(targetId);
          setMessages(history);
        } else if (sessionId) {
          const history = await chatService.getGuestHistory(sessionId);
          setMessages(history);
        }
      } catch (error: any) {
        if (error.response?.status === 429) return;
        console.error('Failed to load AI chat history:', error);
        if (error.response?.status === 401 && user) {
          onAuthExpired();
        }
      }
    },
    [user, sessionId, activeConversationId, onAuthExpired]
  );

  // Reset selected conversation when user changes
  useEffect(() => {
    setActiveConversationId(null);
    setShowHistoryDrawer(false);
    setDeleteTarget(null);
  }, [user?.id]);

  useEffect(() => {
    if (!isOpen) {
      setDeleteTarget(null);
      return;
    }

    const initPanel = async () => {
      if (user) {
        const list = await loadAiConversations();
        const targetId =
          activeConversationId && list.some((c) => c.id === activeConversationId)
            ? activeConversationId
            : list.length > 0
              ? list[0].id
              : null;
        setActiveConversationId(targetId);
        await loadAiHistory(targetId);
      } else {
        await loadAiHistory(null);
      }
    };

    initPanel();
  }, [isOpen, user, sessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: isStreaming ? 'auto' : 'smooth' });
  }, [messages, loading, isStreaming]);

  useEffect(() => {
    return () => {
      streamAbortRef.current?.abort();
    };
  }, []);

  const handleCreateNewConversation = async () => {
    if (creatingNew) return;

    // Abort any active SSE stream cleanly
    streamAbortRef.current?.abort();
    streamAbortRef.current = null;
    setLoading(false);
    setIsStreaming(false);

    if (!user) {
      if (!sessionId) return;
      try {
        setCreatingNew(true);
        await chatService.clearGuestSession(sessionId);
        setMessages([]);
        messageApi.success(AI_CHAT_TEXTS.newChatSuccess);
      } catch {
        messageApi.error(AI_CHAT_TEXTS.newChatError);
      } finally {
        setCreatingNew(false);
      }
      return;
    }

    try {
      setCreatingNew(true);
      const res = await chatService.createNewAiConversation();
      setActiveConversationId(res.conversationId);
      setMessages([]);
      setShowHistoryDrawer(false);
      await loadAiConversations();
      messageApi.success(AI_CHAT_TEXTS.newChatSuccess);
    } catch (error: any) {
      console.error('Failed to create new AI conversation:', error);
      if (error.response?.status === 401) {
        onAuthExpired();
      }
      messageApi.error(AI_CHAT_TEXTS.newChatError);
    } finally {
      setCreatingNew(false);
    }
  };

  const handleSelectConversation = async (convId: number) => {
    streamAbortRef.current?.abort();
    streamAbortRef.current = null;
    setLoading(false);
    setIsStreaming(false);
    setActiveConversationId(convId);
    setShowHistoryDrawer(false);
    await loadAiHistory(convId);
  };

  const abortActiveStream = () => {
    streamAbortRef.current?.abort();
    streamAbortRef.current = null;
    setLoading(false);
    setIsStreaming(false);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);

    try {
      if (deleteTarget.type === 'ALL') {
        abortActiveStream();
        await chatService.clearAllCustomerAiConversations();
        setConversations([]);
        setActiveConversationId(null);
        setMessages([]);
        setShowHistoryDrawer(false);
        messageApi.success(AI_CHAT_TEXTS.clearAllHistorySuccess);
      } else if (deleteTarget.type === 'SINGLE') {
        const targetConvId = deleteTarget.conversationId;
        if (targetConvId === activeConversationId) {
          abortActiveStream();
        }
        await chatService.deleteCustomerAiConversation(targetConvId);
        const remaining = await loadAiConversations();
        if (targetConvId === activeConversationId) {
          const nextId = remaining.length > 0 ? remaining[0].id : null;
          setActiveConversationId(nextId);
          if (nextId) {
            await loadAiHistory(nextId);
          } else {
            setMessages([]);
          }
        }
        messageApi.success(AI_CHAT_TEXTS.clearHistorySuccess);
      } else if (deleteTarget.type === 'CURRENT') {
        abortActiveStream();
        if (!user) {
          if (sessionId) {
            await chatService.clearGuestSession(sessionId);
          }
          setMessages([]);
          messageApi.success(AI_CHAT_TEXTS.clearHistorySuccess);
        } else {
          let targetId = activeConversationId;
          if (!targetId) {
            const list = await loadAiConversations();
            targetId = list.length > 0 ? list[0].id : null;
          }
          if (targetId) {
            await chatService.deleteCustomerAiConversation(targetId);
          }
          const remaining = await loadAiConversations();
          const nextId = remaining.length > 0 ? remaining[0].id : null;
          setActiveConversationId(nextId);
          if (nextId) {
            await loadAiHistory(nextId);
          } else {
            setMessages([]);
          }
          messageApi.success(AI_CHAT_TEXTS.clearHistorySuccess);
        }
      }
      setDeleteTarget(null);
    } catch (error: any) {
      console.error('Failed to delete AI chat history:', error);
      if (error.response?.status === 401 && user) {
        onAuthExpired();
      }
      messageApi.error(AI_CHAT_TEXTS.clearHistoryError);
    } finally {
      setDeleting(false);
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || loading || isStreaming) return;
    setLoading(true);
    setInputValue('');
    setShowHistoryDrawer(false);

    let streamErrored = false;

    try {
      const userMessage: ChatMessage = {
        senderType: 'USER',
        senderName: user ? user.fullName : AI_CHAT_TEXTS.guestSenderName,
        content: text,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMessage]);

      streamAbortRef.current?.abort();
      const abortController = new AbortController();
      streamAbortRef.current = abortController;

      let aiBubbleCreated = false;

      const streamCallbacks = {
        onChunk: (chunkText: string) => {
          if (!aiBubbleCreated) {
            aiBubbleCreated = true;
            setLoading(false);
            setIsStreaming(true);
            setMessages((prev) => [
              ...prev,
              {
                senderType: 'AI',
                senderName: AI_CHAT_TEXTS.title,
                content: chunkText,
                timestamp: new Date().toISOString(),
              },
            ]);
          } else {
            setMessages((prev) => {
              if (prev.length === 0) return prev;
              const updated = [...prev];
              const lastIndex = updated.length - 1;
              updated[lastIndex] = {
                ...updated[lastIndex],
                content: updated[lastIndex].content + chunkText,
              };
              return updated;
            });
          }
        },
        onProduct: (productMsg: ChatMessage) => {
          setMessages((prev) => {
            if (prev.length === 0) return prev;
            const updated = [...prev];
            const lastIndex = updated.length - 1;
            if (updated[lastIndex].senderType === 'AI') {
              updated[lastIndex] = {
                ...updated[lastIndex],
                productId: productMsg.productId,
                productName: productMsg.productName,
                productPrice: productMsg.productPrice,
                productSlug: productMsg.productSlug,
                productSku: productMsg.productSku,
                productImage: productMsg.productImage,
              };
            }
            return updated;
          });
        },
        onDone: () => {
          if (user) {
            loadAiConversations().then((list) => {
              if (!activeConversationId && list.length > 0) {
                setActiveConversationId(list[0].id);
              }
            });
          }
        },
        onError: (errMsg: string) => {
          streamErrored = true;
          messageApi.error(errMsg || AI_CHAT_TEXTS.sendError);
        },
      };

      if (user) {
        await chatService.streamCustomerAiMessage(
          text,
          undefined,
          streamCallbacks,
          abortController.signal,
          activeConversationId
        );
      } else {
        await chatService.streamGuestMessage(sessionId, text, streamCallbacks, abortController.signal);
      }
    } catch (error: any) {
      if (error?.name === 'AbortError') return;
      console.error('Send AI message failed:', error);
      if (error.response?.status === 429) {
        messageApi.error(AI_CHAT_TEXTS.rateLimitError);
      } else if (error.response?.status === 401 && user) {
        onAuthExpired();
        messageApi.error(AI_CHAT_TEXTS.sendError);
      } else if (!streamErrored) {
        messageApi.error(AI_CHAT_TEXTS.sendError);
      }
    } finally {
      streamAbortRef.current = null;
      setLoading(false);
      setIsStreaming(false);
    }
  };

  const formatShortDate = (timeStr?: string) => {
    if (!timeStr) return '';
    try {
      const date = new Date(timeStr);
      if (isNaN(date.getTime())) return '';
      return date.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-6 right-4 sm:right-40 w-[calc(100%-32px)] sm:w-[400px] h-[560px] bg-white/95 backdrop-blur-md border border-primary/20 rounded-2xl shadow-2xl flex flex-col z-[90] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Header */}
      <div className="bg-gradient-to-tr from-primary via-primary-container to-sky-500 p-4 text-white flex items-center justify-between shadow-md relative overflow-hidden">
        <div className="absolute -top-10 -left-10 w-24 h-24 rounded-full bg-white/10 blur-lg pointer-events-none" />
        <div className="absolute -bottom-10 -right-10 w-24 h-24 rounded-full bg-white/10 blur-lg pointer-events-none" />

        <div className="flex items-center gap-3 relative z-10 min-w-0">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center border border-white/30 shadow-sm shrink-0">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col min-w-0">
            <h3 className="font-bold text-sm leading-none flex items-center gap-1.5">
              <span>{AI_CHAT_TEXTS.title}</span>
              <span className="w-2 h-2 rounded-full bg-sky-200 animate-pulse shrink-0" />
            </h3>
            <span className="text-[11px] text-white/85 mt-1 truncate">{AI_CHAT_TEXTS.subtitle}</span>
          </div>
        </div>

        <div className="flex items-center gap-1 relative z-10 shrink-0">
          {/* History Drawer Toggle (Authenticated Users) */}
          {user && (
            <button
              onClick={() => {
                if (!showHistoryDrawer) {
                  loadAiConversations();
                }
                setShowHistoryDrawer((prev) => !prev);
              }}
              className={`p-1.5 rounded-lg transition-colors duration-200 cursor-pointer ${showHistoryDrawer
                ? 'bg-white text-primary'
                : 'text-white/85 hover:text-white hover:bg-white/15'
                }`}
              title={AI_CHAT_TEXTS.historyTooltip}
            >
              <History className="w-4 h-4" />
            </button>
          )}

          {/* Delete Current Conversation History Button */}
          {messages.length > 0 && (
            <button
              onClick={() => setDeleteTarget({ type: 'CURRENT' })}
              disabled={deleting}
              className="p-1.5 hover:bg-white/15 rounded-lg transition-colors duration-200 text-white/85 hover:text-white cursor-pointer disabled:opacity-50"
              title={AI_CHAT_TEXTS.clearHistoryTooltip}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}

          {/* New AI Conversation Button */}
          <button
            onClick={handleCreateNewConversation}
            disabled={creatingNew}
            className="p-1.5 hover:bg-white/15 rounded-lg transition-colors duration-200 text-white/90 hover:text-white cursor-pointer disabled:opacity-50"
            title={AI_CHAT_TEXTS.newChatTooltip}
          >
            <SquarePen className="w-4 h-4" />
          </button>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-white/15 rounded-lg transition-colors duration-200 text-white/85 hover:text-white cursor-pointer"
            title={AI_CHAT_TEXTS.closeTooltip}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Disclaimer Banner */}
      <div className="bg-primary-container/10 px-4 py-2 border-b border-outline-variant/70 flex items-center gap-2 text-[11px] text-primary font-semibold">
        <Info className="w-3.5 h-3.5 text-primary shrink-0" />
        <span>{AI_CHAT_TEXTS.disclaimer}</span>
      </div>

      {/* Body Wrapper (supports Conversation History Drawer & Delete Confirmation overlay) */}
      <div className="flex-1 relative overflow-hidden flex flex-col">
        {deleteTarget && (
          <div className="absolute inset-0 z-30 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-5 animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl border border-outline-variant/70 shadow-2xl p-5 w-full max-w-[310px] flex flex-col items-center text-center">
              <div className="w-11 h-11 rounded-full bg-error-container/70 text-error flex items-center justify-center mb-3">
                <Trash2 className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-sm text-on-surface">
                {deleteTarget.type === 'ALL'
                  ? AI_CHAT_TEXTS.clearAllConfirmTitle
                  : AI_CHAT_TEXTS.deleteConfirmTitle}
              </h4>
              {deleteTarget.type === 'SINGLE' && deleteTarget.title && (
                <p className="text-xs font-semibold text-primary bg-primary/5 border border-primary/15 rounded-lg px-2.5 py-1 mt-2 max-w-full truncate">
                  {deleteTarget.title}
                </p>
              )}
              <p className="text-xs text-on-surface-variant mt-2 leading-relaxed">
                {deleteTarget.type === 'ALL'
                  ? AI_CHAT_TEXTS.clearAllConfirmDesc
                  : AI_CHAT_TEXTS.deleteConfirmDesc}
              </p>
              <div className="flex items-center gap-2.5 w-full mt-4">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                  className="flex-1 h-9 rounded-xl border border-outline-variant text-xs font-bold text-on-surface-variant hover:bg-surface-container-low transition-colors cursor-pointer disabled:opacity-50"
                >
                  {AI_CHAT_TEXTS.cancelDeleteBtn}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={deleting}
                  className="flex-1 h-9 rounded-xl bg-error text-white text-xs font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {deleting ? (
                    <Loader className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  <span>{AI_CHAT_TEXTS.confirmDeleteBtn}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {showHistoryDrawer && user && (
          <div className="absolute inset-0 z-20 bg-white flex flex-col animate-in fade-in duration-150">
            <div className="px-4 py-3 border-b border-outline-variant/60 flex items-center justify-between gap-2 bg-surface-container-low/60">
              <span className="text-xs font-extrabold text-on-surface flex items-center gap-1.5 truncate">
                <History className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="truncate">{AI_CHAT_TEXTS.historyPanelTitle}</span>
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                {conversations.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ type: 'ALL' })}
                    disabled={deleting}
                    title={AI_CHAT_TEXTS.clearAllTooltip}
                    className="text-[11px] font-bold flex items-center gap-1 px-2 py-1 rounded-lg bg-error-container/50 text-error border border-error/20 hover:bg-error-container/80 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>{AI_CHAT_TEXTS.clearAllButtonLabel}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCreateNewConversation}
                  disabled={creatingNew}
                  className="text-[11px] font-bold flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{AI_CHAT_TEXTS.newChatButtonLabel}</span>
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {conversations.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-on-surface-variant p-4">
                  <MessageSquare className="w-7 h-7 text-outline/60 mb-2" />
                  <p className="text-xs font-medium">{AI_CHAT_TEXTS.historyEmpty}</p>
                </div>
              ) : (
                conversations.map((conv) => {
                  const isCurrent = conv.id === activeConversationId;
                  return (
                    <div
                      key={conv.id}
                      className={`w-full rounded-xl border transition-all duration-150 flex items-center gap-1 pr-2 ${isCurrent
                        ? 'bg-primary/5 border-primary/40 ring-1 ring-primary/20'
                        : 'bg-surface-container-lowest border-outline-variant/50 hover:border-primary/40 hover:bg-primary/5'
                        }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectConversation(conv.id)}
                        className="flex-1 min-w-0 text-left p-3 pr-1 cursor-pointer flex flex-col gap-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-on-surface truncate flex-1">
                            {conv.title}
                          </span>
                          <span className="text-[10px] text-on-surface-variant shrink-0">
                            {formatShortDate(conv.lastMessageTime)}
                          </span>
                        </div>
                        <span className="text-[11px] text-on-surface-variant truncate">
                          {conv.lastMessage || AI_CHAT_TEXTS.emptyMessagePreview}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            type: 'SINGLE',
                            conversationId: conv.id,
                            title: conv.title,
                          })
                        }
                        disabled={deleting}
                        title={AI_CHAT_TEXTS.deleteConversationTooltip}
                        className="shrink-0 p-1.5 rounded-lg text-on-surface-variant/70 hover:text-error hover:bg-error-container/60 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Message List */}
        <div className="flex-1 p-4 overflow-y-auto bg-surface-container-lowest/30 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-5 text-on-surface-variant">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-3">
                <Sparkles className="w-6 h-6 text-primary animate-pulse" />
              </div>
              <h4 className="font-bold text-sm text-on-surface">{AI_CHAT_TEXTS.welcomeTitle}</h4>
              <p className="text-xs mt-1 max-w-[250px] leading-relaxed">{AI_CHAT_TEXTS.welcomeSubtitle}</p>
              <div className="mt-4 flex flex-col gap-2 w-full max-w-[250px]">
                {AI_CHAT_TEXTS.suggestionChips.map((chip, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(chip)}
                    className="text-xs bg-surface border border-outline-variant hover:border-primary hover:bg-primary-container/15 text-left px-3.5 py-2.5 rounded-xl transition-all duration-200 text-on-surface truncate font-semibold shadow-sm cursor-pointer"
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

                return (
                  <div key={index} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${isUser
                        ? 'bg-gradient-to-tr from-primary to-primary-container text-white rounded-tr-none border border-primary/10'
                        : 'bg-white text-on-surface border border-outline-variant rounded-tl-none'
                        }`}
                    >
                      {!isUser && (
                        <span className="text-[10px] block font-bold mb-1 text-primary flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          <span>{msg.senderName}</span>
                        </span>
                      )}
                      <div className="space-y-1">
                        {formatChatMessageContent(msg.content)}
                        {isStreaming && isAi && index === messages.length - 1 && (
                          <span className="inline-block w-1.5 h-4 ml-0.5 align-middle bg-primary animate-pulse rounded-sm" />
                        )}
                      </div>
                    </div>
                    <ProductChatCard msg={msg} onAddToCart={onAddToCart} />
                  </div>
                );
              })}
              {loading && (
                <div className="flex items-center gap-2 text-on-surface-variant text-xs pl-2">
                  <Loader className="w-4 h-4 animate-spin text-primary" />
                  <span>{AI_CHAT_TEXTS.loadingText}</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>
      </div>

      {/* Quick Suggestions & Shortcut to Staff Chat */}
      <div className="px-3 py-2 border-t border-outline-variant/60 bg-surface-container-low/70 flex items-center justify-between gap-2 shrink-0">
        {messages.length > 0 ? (
          <div className="flex gap-1.5 overflow-x-auto scrollbar-hide flex-1">
            {AI_CHAT_TEXTS.suggestionChips.slice(0, 2).map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(chip)}
                className="text-[11px] whitespace-nowrap bg-white border border-outline-variant hover:border-primary px-2.5 py-1 rounded-full transition-all duration-200 text-on-surface-variant font-medium cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>
        ) : (
          <span className="text-[11px] text-on-surface-variant font-medium truncate">
            {AI_CHAT_TEXTS.switchToStaffHint}
          </span>
        )}
        <button
          onClick={onSwitchToStaff}
          className="text-[11px] whitespace-nowrap flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-bold transition-colors cursor-pointer shrink-0"
        >
          <Headphones className="w-3 h-3" />
          <span>{AI_CHAT_TEXTS.pharmacistShortcutLabel}</span>
        </button>
      </div>

      {/* Input Area */}
      <div className="p-3 border-t border-outline-variant bg-surface flex items-center gap-2">
        <Input
          placeholder={AI_CHAT_TEXTS.placeholder}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onPressEnter={() => handleSendMessage(inputValue)}
          className="rounded-xl border-outline focus:border-primary text-sm h-10 flex-1"
          disabled={loading || isStreaming}
          maxLength={2000}
        />
        <Button
          type="primary"
          shape="circle"
          onClick={() => handleSendMessage(inputValue)}
          disabled={!inputValue.trim() || loading || isStreaming}
          className="bg-primary flex items-center justify-center w-10 h-10 shrink-0 border-0"
          icon={<Send className="w-4 h-4 text-white" />}
        />
      </div>
    </div>
  );
};
