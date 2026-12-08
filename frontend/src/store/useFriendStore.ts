import { create } from 'zustand';
import { FriendItem } from '../types';
import { api } from '../services/api';

interface FriendState {
  friends: FriendItem[];
  isLoading: boolean;

  loadFriends: () => Promise<void>;
  sendFriendRequest: (username: string) => Promise<void>;
  respondFriendRequest: (friendshipId: string, accept: boolean) => Promise<void>;
  removeFriend: (friendshipId: string) => Promise<void>;
}

export const useFriendStore = create<FriendState>((set, get) => ({
  friends: [],
  isLoading: false,

  loadFriends: async () => {
    set({ isLoading: true });
    try {
      const res: any = await api.get('/friends');
      set({ friends: res.data || [], isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  sendFriendRequest: async (username) => {
    await api.post('/friends/request', { username });
    await get().loadFriends();
  },

  respondFriendRequest: async (friendshipId, accept) => {
    await api.post('/friends/respond', { friendshipId, accept });
    await get().loadFriends();
  },

  removeFriend: async (friendshipId) => {
    await api.delete(`/friends/${friendshipId}`);
    set((state) => ({
      friends: state.friends.filter((f) => f.friendshipId !== friendshipId),
    }));
  },
}));
