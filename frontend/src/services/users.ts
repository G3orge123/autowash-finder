import { apiClient } from './api';
import { UserProfileData, UserProfileUpdateRequest } from '../types';

export const usersService = {
  getProfile: async (): Promise<UserProfileData> => {
    return apiClient.get<UserProfileData>('/users/me');
  },

  updateProfile: async (data: UserProfileUpdateRequest): Promise<UserProfileData> => {
    return apiClient.put<UserProfileData>('/users/me', data);
  },
};

export default usersService;
