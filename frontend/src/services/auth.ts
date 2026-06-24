import { apiClient } from './api';
import { User, LoginRequest, BackendRegisterRequest, AuthResponse } from '../types';

export const authService = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
    return response;
  },

  register: async (data: BackendRegisterRequest): Promise<string> => {
    return apiClient.post<string>('/auth/register', data);
  },

  logout: async (): Promise<void> => {
    apiClient.logout();
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await apiClient.get<User>('/auth/me');
    return response;
  },

  refreshToken: async (refreshToken: string): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/refresh', {
      refreshToken,
    });
    return response;
  },

  updateProfile: async (userId: string, data: Partial<User>): Promise<User> => {
    const response = await apiClient.patch<User>(`/users/${userId}`, data);
    return response;
  },
};

export default authService;
