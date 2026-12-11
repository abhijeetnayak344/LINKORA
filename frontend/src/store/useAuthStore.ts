import { create } from 'zustand';
import { User } from '../types';
import { api } from '../services/api';
import { socketService } from '../services/socket';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  micMuted: boolean;
  soundMuted: boolean;
  theme: 'dark' | 'light';

  login: (data: { emailOrUsername: string; password: string; inviteCode?: string }) => Promise<string | null>;
  register: (data: { email?: string; username: string; password: string; displayName?: string; inviteCode?: string }) => Promise<string | null>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  updateProfile: (data: Partial<User['profile']>) => Promise<void>;
  toggleMic: () => void;
  toggleSound: () => void;
  setTheme: (theme: 'dark' | 'light') => void;
  updateRewardBalance: (newBalance: number, newLevel?: number) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: Boolean(localStorage.getItem('linkora_access_token')),
  isLoading: true,
  error: null,
  micMuted: false,
  soundMuted: false,
  theme: 'dark',

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const res: any = await api.post('/auth/login', credentials);
      const { user, accessToken, refreshToken, invitedConversationId } = res.data;

      localStorage.setItem('linkora_access_token', accessToken);
      if (refreshToken) {
        localStorage.setItem('linkora_refresh_token', refreshToken);
      }
      set({ user, isAuthenticated: true, isLoading: false });

      socketService.connect();
      return invitedConversationId || null;
    } catch (err: any) {
      set({ error: err.message || 'Login failed', isLoading: false });
      throw err;
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const res: any = await api.post('/auth/register', data);
      const { user, accessToken, refreshToken, invitedConversationId } = res.data;

      localStorage.setItem('linkora_access_token', accessToken);
      if (refreshToken) {
        localStorage.setItem('linkora_refresh_token', refreshToken);
      }
      set({ user, isAuthenticated: true, isLoading: false });

      socketService.connect();
      return invitedConversationId || null;
    } catch (err: any) {
      set({ error: err.message || 'Registration failed', isLoading: false });
      throw err;
    }
  },

  logout: async () => {
    try {
      const refreshToken = localStorage.getItem('linkora_refresh_token');
      await api.post('/auth/logout', { refreshToken });
    } catch {}
    localStorage.removeItem('linkora_access_token');
    localStorage.removeItem('linkora_refresh_token');
    socketService.disconnect();
    set({ user: null, isAuthenticated: false });
  },

  checkAuth: async () => {
    const token = localStorage.getItem('linkora_access_token');
    if (!token) {
      set({ user: null, isAuthenticated: false, isLoading: false });
      return;
    }

    try {
      const res: any = await api.get('/auth/me');
      set({ user: res.data, isAuthenticated: true, isLoading: false });
      socketService.connect();
    } catch {
      localStorage.removeItem('linkora_access_token');
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  updateProfile: async (data) => {
    try {
      const res: any = await api.patch('/users/profile', data);
      set((state) => ({
        user: state.user ? { ...state.user, profile: res.data } : null,
      }));
    } catch (err: any) {
      throw err;
    }
  },

  toggleMic: () => {
    const next = !get().micMuted;
    set({ micMuted: next });
    get().updateProfile({ micMuted: next }).catch(() => {});
  },

  toggleSound: () => {
    const next = !get().soundMuted;
    set({ soundMuted: next });
    get().updateProfile({ soundMuted: next }).catch(() => {});
  },

  setTheme: (theme) => {
    set({ theme });
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  },

  updateRewardBalance: (newBalance: number, newLevel?: number) => {
    set((state) => {
      if (!state.user || !state.user.rewardBalance) return state;
      return {
        user: {
          ...state.user,
          rewardBalance: {
            ...state.user.rewardBalance,
            currentBalance: newBalance,
            totalEarned: Math.max(state.user.rewardBalance.totalEarned, newBalance),
            level: newLevel || state.user.rewardBalance.level,
          },
        },
      };
    });
  },
}));
