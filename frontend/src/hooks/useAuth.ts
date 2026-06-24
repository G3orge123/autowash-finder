import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/auth';
import { apiClient } from '../services/api';
import { BackendRegisterRequest, LoginRequest, Role, User } from '../types';

const AUTH_QUERY_KEY = ['auth', 'user'];
const AUTH_USER_KEY = 'authUser';

const getStoredUser = (): User | null => {
  const stored = localStorage.getItem(AUTH_USER_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored) as User;
  } catch {
    localStorage.removeItem(AUTH_USER_KEY);
    return null;
  }
};

const buildUser = (email: string, rawRoles?: string[]): User => {
  const roles: Role[] = (rawRoles ?? ['ROLE_USER'])
    .map((r) => r.replace('ROLE_', '') as Role)
    .filter((r): r is Role => ['USER', 'OWNER', 'ADMIN'].includes(r));

  return {
    id: email,
    email,
    roles: roles.length > 0 ? roles : ['USER'],
    profile: { id: email, fullName: email.split('@')[0] },
    createdAt: new Date().toISOString(),
  };
};

export const useAuth = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const userQuery = useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => getStoredUser(),
    retry: false,
    staleTime: Infinity,
    initialData: getStoredUser,
  });

  const loginMutation = useMutation({
    mutationFn: (credentials: LoginRequest) => authService.login(credentials),
    onSuccess: (data) => {
      const token = data.accessToken || data.token;
      if (token) apiClient.setAccessToken(token);
      const user = data.user || buildUser(data.email || '', data.roles);
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
      queryClient.setQueryData(AUTH_QUERY_KEY, user);
      navigate('/');
    },
  });

  const registerMutation = useMutation({
    mutationFn: (data: BackendRegisterRequest) => authService.register(data),
    onSuccess: () => {
      navigate('/login');
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      localStorage.removeItem(AUTH_USER_KEY);
      queryClient.clear();
      navigate('/login');
    },
  });

  return {
    user: userQuery.data,
    isLoading: userQuery.isLoading,
    isAuthenticated: !!userQuery.data && apiClient.isAuthenticated(),
    login: loginMutation.mutate,
    loginLoading: loginMutation.isPending,
    loginError: loginMutation.error as any,
    register: registerMutation.mutate,
    registerLoading: registerMutation.isPending,
    registerError: registerMutation.error as any,
    logout: logoutMutation.mutate,
    logoutLoading: logoutMutation.isPending,
  };
};

export const useUserMe = () =>
  useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: () => authService.getCurrentUser(),
    retry: false,
  });

export default useAuth;
