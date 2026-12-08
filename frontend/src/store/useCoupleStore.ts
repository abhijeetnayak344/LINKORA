import { create } from 'zustand';
import { CoupleProfile } from '../types';
import { api } from '../services/api';

interface CoupleState {
  couple: CoupleProfile | null;
  isLoading: boolean;

  loadCoupleProfile: () => Promise<void>;
  sendInvite: (targetUserId: string, coupleName?: string) => Promise<void>;
  respondInvite: (coupleLinkId: string, accept: boolean) => Promise<void>;
  unlink: (coupleLinkId: string) => Promise<void>;
}

export const useCoupleStore = create<CoupleState>((set, get) => ({
  couple: null,
  isLoading: false,

  loadCoupleProfile: async () => {
    set({ isLoading: true });
    try {
      const res: any = await api.get('/couples/profile');
      set({ couple: res.data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  sendInvite: async (targetUserId, coupleName) => {
    await api.post('/couples/invite', { targetUserId, coupleName });
    await get().loadCoupleProfile();
  },

  respondInvite: async (coupleLinkId, accept) => {
    await api.post('/couples/respond', { coupleLinkId, accept });
    await get().loadCoupleProfile();
  },

  unlink: async (coupleLinkId) => {
    await api.post(`/couples/unlink/${coupleLinkId}`);
    set({ couple: null });
  },
}));
