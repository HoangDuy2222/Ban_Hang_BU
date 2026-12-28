import { axiosClient } from '@/lib/axios';

export interface ChatMessage {
  senderType: 'USER' | 'AI' | 'STAFF' | 'SYSTEM';
  senderName: string;
  content: string;
  productId?: number;
  productName?: string;
  productPrice?: number;
  productSlug?: string;
  productSku?: string;
  productImage?: string;
  timestamp?: string;
}

export type CustomerStaffStatus = 'IDLE' | 'WAITING' | 'ACTIVE' | 'CLOSED';

export interface CustomerStaffHistoryResponse {
  conversationId: number | null;
  status: CustomerStaffStatus;
  assignedStaffName: string | null;
  messages: ChatMessage[];
}

export interface ChatStreamCallbacks {
  onChunk: (text: string) => void;
  onProduct?: (productMsg: ChatMessage) => void;
  onDone?: () => void;
  onError?: (errorMessage: string) => void;
}

interface HttpStatusError extends Error {
  response?: {
    status: number;
  };
}

const getApiBaseUrl = () => (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');

async function streamSsePost(
  endpoint: string,
  payload: Record<string, unknown>,
  callbacks: ChatStreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify(payload),
    signal,
  });

  if (!response.ok) {
    let errorMessage = `HTTP ${response.status}`;
    try {
      const errBody = await response.json();
      if (errBody?.message) {
        errorMessage = errBody.message;
      }
    } catch {
      // Response body may not be JSON
    }
    const err = new Error(errorMessage) as HttpStatusError;
    err.response = { status: response.status };
    throw err;
  }

  if (!response.body) {
    throw new Error('Trình duyệt không hỗ trợ ReadableStream cho SSE.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  const processFrame = (rawFrame: string) => {
    const trimmed = rawFrame.trim();
    if (!trimmed) return;

    let eventName = 'message';
    const dataLines: string[] = [];

    for (const line of rawFrame.split('\n')) {
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trimStart());
      }
    }

    const rawData = dataLines.join('\n');
    let parsed: any = null;
    if (rawData) {
      try {
        parsed = JSON.parse(rawData);
      } catch {
        parsed = { text: rawData };
      }
    }

    switch (eventName) {
      case 'chunk':
        if (typeof parsed?.text === 'string' && parsed.text.length > 0) {
          callbacks.onChunk(parsed.text);
        }
        break;
      case 'product':
        if (parsed) {
          callbacks.onProduct?.(parsed as ChatMessage);
        }
        break;
      case 'error':
        callbacks.onError?.(parsed?.message || 'Đã xảy ra lỗi khi nhận phản hồi từ AI.');
        break;
      case 'done':
        callbacks.onDone?.();
        break;
      default:
        if (typeof parsed?.text === 'string' && parsed.text.length > 0) {
          callbacks.onChunk(parsed.text);
        }
        break;
    }
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');

      let separatorIndex = buffer.indexOf('\n\n');
      while (separatorIndex !== -1) {
        const frame = buffer.slice(0, separatorIndex);
        buffer = buffer.slice(separatorIndex + 2);
        processFrame(frame);
        separatorIndex = buffer.indexOf('\n\n');
      }
    }

    buffer += decoder.decode().replace(/\r\n/g, '\n');
    if (buffer.trim()) {
      processFrame(buffer);
    }
  } finally {
    reader.releaseLock();
  }
}

export interface CustomerAiConversationSummary {
  id: number;
  title: string;
  lastMessage: string;
  lastMessageTime: string;
  createDate: string;
  messageCount: number;
}

export interface ConversationInfo {
  id: number;
  customerName: string;
  customerEmail: string;
  type: 'STAFF' | 'STAFF_CLOSED' | 'AI';
  status: 'PENDING' | 'ACTIVE' | 'CLOSED';
  isAssignedToMe: boolean;
  assignedStaffName: string | null;
  createDate: string;
  lastMessage: string;
  lastMessageTime: string;
}

export const chatService = {
  // ==========================================
  // Guest AI Chat APIs
  // ==========================================
  async sendGuestMessage(sessionId: string, content: string): Promise<ChatMessage> {
    const response = await axiosClient.post<ChatMessage>('/api/v1/chat/guest/message', {
      sessionId,
      content,
    });
    return response.data;
  },

  async streamGuestMessage(
    sessionId: string,
    content: string,
    callbacks: ChatStreamCallbacks,
    signal?: AbortSignal
  ): Promise<void> {
    await streamSsePost('/api/v1/chat/guest/message/stream', { sessionId, content }, callbacks, signal);
  },

  async getGuestHistory(sessionId: string): Promise<ChatMessage[]> {
    const response = await axiosClient.get<ChatMessage[]>(
      `/api/v1/chat/guest/history?sessionId=${sessionId}&t=${Date.now()}`
    );
    return response.data;
  },

  async clearGuestSession(sessionId: string): Promise<void> {
    await axiosClient.post('/api/v1/chat/guest/clear', { sessionId });
  },

  // ==========================================
  // Customer AI Chat APIs (Dedicated AI Threads)
  // ==========================================
  async sendCustomerAiMessage(
    content: string,
    productId?: number,
    conversationId?: number | null
  ): Promise<ChatMessage> {
    const response = await axiosClient.post<ChatMessage>(
      '/api/v1/chat/customer/ai/message',
      {
        content,
        ...(productId !== undefined ? { productId } : {}),
        ...(conversationId ? { conversationId } : {}),
      },
      { skipAuthRedirect: true } as any
    );
    return response.data;
  },

  async streamCustomerAiMessage(
    content: string,
    productId: number | undefined,
    callbacks: ChatStreamCallbacks,
    signal?: AbortSignal,
    conversationId?: number | null
  ): Promise<void> {
    await streamSsePost(
      '/api/v1/chat/customer/ai/message/stream',
      {
        content,
        ...(productId !== undefined ? { productId } : {}),
        ...(conversationId ? { conversationId } : {}),
      },
      callbacks,
      signal
    );
  },

  async getCustomerAiHistory(conversationId?: number | null): Promise<ChatMessage[]> {
    const response = await axiosClient.get<ChatMessage[]>('/api/v1/chat/customer/ai/history', {
      params: {
        t: Date.now(),
        ...(conversationId ? { conversationId } : {}),
      },
      skipAuthRedirect: true,
    } as any);
    return response.data;
  },

  async createNewAiConversation(): Promise<{ success: boolean; conversationId: number; message: string }> {
    const response = await axiosClient.post<{ success: boolean; conversationId: number; message: string }>(
      '/api/v1/chat/customer/ai/new',
      {},
      { skipAuthRedirect: true } as any
    );
    return response.data;
  },

  async getCustomerAiConversations(): Promise<CustomerAiConversationSummary[]> {
    const response = await axiosClient.get<CustomerAiConversationSummary[]>(
      '/api/v1/chat/customer/ai/conversations',
      {
        params: { t: Date.now() },
        skipAuthRedirect: true,
      } as any
    );
    return response.data;
  },

  async deleteCustomerAiConversation(
    conversationId: number
  ): Promise<{ success: boolean; message: string }> {
    const response = await axiosClient.delete<{ success: boolean; message: string }>(
      `/api/v1/chat/customer/ai/conversations/${conversationId}`,
      { skipAuthRedirect: true } as any
    );
    return response.data;
  },

  async clearAllCustomerAiConversations(): Promise<{ success: boolean; message: string }> {
    const response = await axiosClient.delete<{ success: boolean; message: string }>(
      '/api/v1/chat/customer/ai/conversations',
      { skipAuthRedirect: true } as any
    );
    return response.data;
  },

  // ==========================================
  // Customer Staff Consultation APIs (Dedicated Staff Thread)
  // ==========================================
  async sendCustomerStaffMessage(content: string, productId?: number): Promise<ChatMessage> {
    const response = await axiosClient.post<ChatMessage>(
      '/api/v1/chat/customer/staff/message',
      { content, productId },
      { skipAuthRedirect: true } as any
    );
    return response.data;
  },

  async getCustomerStaffHistory(): Promise<CustomerStaffHistoryResponse> {
    const response = await axiosClient.get<CustomerStaffHistoryResponse>(
      '/api/v1/chat/customer/staff/history',
      {
        params: { t: Date.now() },
        skipAuthRedirect: true,
      } as any
    );
    return response.data;
  },

  // ==========================================
  // Staff / Admin Chat Management APIs
  // ==========================================
  async getConversationsForStaff(): Promise<ConversationInfo[]> {
    const response = await axiosClient.get<ConversationInfo[]>(
      `/api/v1/chat/staff/conversations?t=${Date.now()}`
    );
    return response.data;
  },

  async assignConversation(conversationId: number): Promise<{ success: boolean; message: string }> {
    const response = await axiosClient.post<{ success: boolean; message: string }>(
      `/api/v1/chat/staff/conversations/${conversationId}/assign`
    );
    return response.data;
  },

  async sendStaffMessage(conversationId: number, content: string): Promise<ChatMessage> {
    const response = await axiosClient.post<ChatMessage>(
      `/api/v1/chat/staff/conversations/${conversationId}/message`,
      { content }
    );
    return response.data;
  },

  async closeConversation(conversationId: number): Promise<{ success: boolean; message: string }> {
    const response = await axiosClient.post<{ success: boolean; message: string }>(
      `/api/v1/chat/staff/conversations/${conversationId}/close`
    );
    return response.data;
  },

  async getConversationMessages(conversationId: number): Promise<ChatMessage[]> {
    const response = await axiosClient.get<ChatMessage[]>(
      `/api/v1/chat/staff/conversations/${conversationId}/messages?t=${Date.now()}`
    );
    return response.data;
  },
};
