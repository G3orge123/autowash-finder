import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersService } from '../services/users';
import { UserProfileUpdateRequest } from '../types';

const KEY = ['users', 'me'];

export const useProfile = () =>
  useQuery({
    queryKey: KEY,
    queryFn: () => usersService.getProfile(),
    staleTime: 1000 * 60 * 5,
  });

export const useUpdateProfile = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UserProfileUpdateRequest) => usersService.updateProfile(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
};
