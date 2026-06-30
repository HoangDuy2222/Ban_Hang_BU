import { axiosClient } from '@/lib/axios';

export interface ChatMessage {
  senderType: 'USER' | 'AI' | 'STAFF';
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

export interface ConversationInfo {
  id: number;
  customerName: string;
  customerEmail: string;
  type: 'AI' | 'STAFF';
  isAssignedToMe: boolean;
  assignedStaffName: string | null;
  createDate: string;
  lastMessage: string;
  lastMessageTime: string;
}

export const chatService = {
  // ==========================================
  // Guest Chat APIs
  // ==========================================
  async sendGuestMessage(sessionId: string, content: string): Promise<ChatMessage> {
    const response = await axiosClient.post<ChatMessage>('/api/v1/chat/guest/message', {
      sessionId,
      content,
    });
    return response.data;
  },

  async getGuestHistory(sessionId: string): Promise<ChatMessage[]> {
    const response = await axiosClient.get<ChatMessage[]>(`/api/v1/chat/guest/history?sessionId=${sessionId}&t=${Date.now()}`);
    return response.data;
  },

  async clearGuestSession(sessionId: string): Promise<void> {
    await axiosClient.post('/api/v1/chat/guest/clear', { sessionId });
  },

  // ==========================================
  // Customer Chat APIs
  // ==========================================
  async sendCustomerMessage(content: string, productId?: number): Promise<ChatMessage> {
    const response = await axiosClient.post<ChatMessage>('/api/v1/chat/customer/message', {
      content,
      productId
    }, { skipAuthRedirect: true } as any);
    return response.data;
  },

  async getCustomerHistory(): Promise<ChatMessage[]> {
    const response = await axiosClient.get<ChatMessage[]>('/api/v1/chat/customer/history', {
      params: { t: Date.now() },
      skipAuthRedirect: true
    } as any);
    return response.data;
  },

  async requestStaff(): Promise<{ success: boolean; message: string }> {
    const response = await axiosClient.post<{ success: boolean; message: string }>('/api/v1/chat/customer/request-staff', {}, {
      skipAuthRedirect: true
    } as any);
    return response.data;
  },

  async switchToAI(): Promise<{ success: boolean; message: string }> {
    const response = await axiosClient.post<{ success: boolean; message: string }>('/api/v1/chat/customer/switch-to-ai', {}, {
      skipAuthRedirect: true
    } as any);
    return response.data;
  },

  // ==========================================
  // Staff Chat APIs
  // ==========================================
  async getConversationsForStaff(): Promise<ConversationInfo[]> {
    const response = await axiosClient.get<ConversationInfo[]>(`/api/v1/chat/staff/conversations?t=${Date.now()}`);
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
