import { create } from 'zustand';
import { StatusFeedUser } from '../types';
import { api } from '../services/api';

interface StatusState {
  feed: StatusFeedUser[];
  activeStoryUser: StatusFeedUser | null;
  activeStoryIndex: number;
  isLoading: boolean;

  loadFeed: () => Promise<void>;
  createStatus: (data: { caption?: string; mediaUrl?: string; mediaType?: 'TEXT' | 'IMAGE' | 'VIDEO'; textBackground?: string }) => Promise<void>;
  openStory: (userFeed: StatusFeedUser, index?: number) => void;
  closeStory: () => void;
  nextStory: () => void;
  prevStory: () => void;
  markViewed: (statusId: string) => Promise<void>;
  reactToStatus: (statusId: string, emoji: string) => Promise<void>;
}

export const useStatusStore = create<StatusState>((set, get) => ({
  feed: [],
  activeStoryUser: null,
  activeStoryIndex: 0,
  isLoading: false,

  loadFeed: async () => {
    set({ isLoading: true });
    try {
      const res: any = await api.get('/statuses/feed');
      set({ feed: res.data || [], isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  createStatus: async (data) => {
    await api.post('/statuses', data);
    await get().loadFeed();
  },

  openStory: (userFeed, index = 0) => {
    set({ activeStoryUser: userFeed, activeStoryIndex: index });
    const currentStatus = userFeed.statuses[index];
    if (currentStatus && !currentStatus.hasViewed) {
      get().markViewed(currentStatus.id);
    }
  },

  closeStory: () => {
    set({ activeStoryUser: null, activeStoryIndex: 0 });
  },

  nextStory: () => {
    const { activeStoryUser, activeStoryIndex } = get();
    if (!activeStoryUser) return;

    if (activeStoryIndex < activeStoryUser.statuses.length - 1) {
      const nextIdx = activeStoryIndex + 1;
      set({ activeStoryIndex: nextIdx });
      const nextStatus = activeStoryUser.statuses[nextIdx];
      if (nextStatus && !nextStatus.hasViewed) {
        get().markViewed(nextStatus.id);
      }
    } else {
      // Advance to next user or close
      const { feed } = get();
      const userIdx = feed.findIndex((u) => u.user.id === activeStoryUser.user.id);
      if (userIdx !== -1 && userIdx < feed.length - 1) {
        get().openStory(feed[userIdx + 1], 0);
      } else {
        get().closeStory();
      }
    }
  },

  prevStory: () => {
    const { activeStoryIndex } = get();
    if (activeStoryIndex > 0) {
      set({ activeStoryIndex: activeStoryIndex - 1 });
    }
  },

  markViewed: async (statusId) => {
    try {
      await api.post(`/statuses/${statusId}/view`);
    } catch {}
  },

  reactToStatus: async (statusId, emoji) => {
    await api.post(`/statuses/${statusId}/react`, { emoji });
  },
}));
