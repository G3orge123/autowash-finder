import { create } from 'zustand';

interface AuthState {
  token: string | null;
  userEmail: string | null;
  setAuth: (token: string, email: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('washify_jwt_token'),
  userEmail: localStorage.getItem('washify_user_email'),

  setAuth: (token, email) => {
    localStorage.setItem('washify_jwt_token', token);
    localStorage.setItem('washify_user_email', email);
    set({ token, userEmail: email });
  },

  logout: () => {
    localStorage.removeItem('washify_jwt_token');
    localStorage.removeItem('washify_user_email');
    set({ token: null, userEmail: null });
  },
}));