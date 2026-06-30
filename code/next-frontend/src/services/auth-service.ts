import { axiosClient } from '@/lib/axios';
import { LoginFormData, RegisterFormData, ResetPasswordFormData } from '@/schemas/auth';
import { LoginResponse, AuthResponse, User } from '@/types/auth';

const USER_KEY = 'pharmaflow_user';

export const authService = {
  async login(data: LoginFormData): Promise<LoginResponse> {
    // Với HttpOnly Cookie, Backend sẽ trả về Set-Cookie header
    const response = await axiosClient.post<LoginResponse>('/users/login', data);
    this.setSession(response.data);
    return response.data;
  },

  async register(data: RegisterFormData): Promise<AuthResponse> {
    const response = await axiosClient.post<AuthResponse>('/users/register', data);
    this.setSession(response.data);
    return response.data;
  },

  async forgotPassword(email: string): Promise<void> {
    await axiosClient.post('/users/forgot-password', { email });
   
  },

  async validateResetToken(token: string): Promise<{valid: boolean}> {
    const response = await axiosClient.get<{valid: boolean}>(`/users/validate-reset-token?token=${token}`);
    return response.data;
  },

  async resetPassword(data: ResetPasswordFormData): Promise<void> {
    await axiosClient.post('/users/reset-password', {
      token: data.token,
      newPassword: data.password,
      password: data.password
    });
  },

  async logout(): Promise<void> {
    try {
      await axiosClient.post('/users/logout');
    } catch (error) {
      console.warn('Logout API failed or not found, clearing local session anyway.', error);
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(USER_KEY);
        window.dispatchEvent(new Event('pharmaflow_auth_change'));
      }
    }
  },

  setSession(auth: AuthResponse): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(USER_KEY, JSON.stringify(auth.user));
      window.dispatchEvent(new Event('pharmaflow_auth_change'));
    }
  },

  getUser(): User | null {
    if (typeof window !== 'undefined') {
      const user = localStorage.getItem(USER_KEY);
      if (!user) return null;
      try {
        return JSON.parse(user) as User;
      } catch (error) {
        console.error('Error parsing user from localStorage:', error);
        return null;
      }
    }
    return null;
  },

  isAuthenticated(): boolean {
    // Kiểm tra xem có thông tin user không (đây chỉ là kiểm tra ở client-side)
    return !!this.getUser();
  },
};
