import { axiosClient } from '@/lib/axios';
import { ADMIN_USERS_API } from '@/constants/routes';
import { AxiosError } from 'axios';

export interface UserManagementDto {
  id: number;
  username: string;
  email: string;
  fullName: string;
  gender: string;
  dob: string;
  phone: string;
  role: string;
  isActive: boolean;
}

export interface CreateUserDto {
  username?: string;
  email?: string;
  fullName?: string;
  gender?: string;
  dob?: string;
  phone?: string;
  role?: string;
  password?: string;
}

export type UpdateUserDto = Partial<CreateUserDto>;

class UserService {
  async getAllUsers(): Promise<UserManagementDto[]> {
    try {
      const response = await axiosClient.get(ADMIN_USERS_API.GET);
      return response.data;
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  }

  async createUser(data: CreateUserDto): Promise<UserManagementDto> {
    try {
      const response = await axiosClient.post(ADMIN_USERS_API.CREATE, data);
      return response.data;
    } catch (error: unknown) {
      console.error('Error creating user:', error);
      if (error instanceof AxiosError) {
        throw new Error(error.response?.data || 'Có lỗi xảy ra khi tạo tài khoản');
      }
      throw error;
    }
  }

  async updateUser(id: number, data: UpdateUserDto): Promise<UserManagementDto> {
    try {
      const response = await axiosClient.put(ADMIN_USERS_API.UPDATE(id), data);
      return response.data;
    } catch (error: unknown) {
      console.error('Error updating user:', error);
      if (error instanceof AxiosError) {
        throw new Error(error.response?.data || 'Có lỗi xảy ra khi cập nhật tài khoản');
      }
      throw error;
    }
  }

  async updateUserStatus(id: number, isActive: boolean): Promise<void> {
    try {
      await axiosClient.put(ADMIN_USERS_API.UPDATE_STATUS(id), { isActive });
    } catch (error: unknown) {
      console.error('Error updating user status:', error);
      if (error instanceof AxiosError) {
        throw new Error(error.response?.data || 'Có lỗi xảy ra khi cập nhật trạng thái');
      }
      throw error;
    }
  }

  async deleteUser(id: number): Promise<void> {
    try {
      await axiosClient.delete(ADMIN_USERS_API.DELETE(id));
    } catch (error: unknown) {
      console.error('Error deleting user:', error);
      if (error instanceof AxiosError) {
        throw new Error(error.response?.data || 'Có lỗi xảy ra khi xóa tài khoản');
      }
      throw error;
    }
  }
}

export const adminUserService = new UserService();
