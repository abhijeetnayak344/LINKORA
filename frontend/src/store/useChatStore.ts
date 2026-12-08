import { create } from 'zustand';
import { Message, Conversation } from '../types';
import { api } from '../services/api';
import { socketService } from '../services/socket';
import { useAuthStore } from './useAuthStore';

interface ChatState {
  messages: Message[];
  conversations: Conversation[];
  activeConversation: Conversation | null;
  isLoadingMessages: boolean;
  typingUsers: { [key: string]: string[] }; // targetId -> Array of usernames

  loadChannelMessages: (channelId: string) => Promise<void>;
  loadConversations: () => Promise<void>;
  selectConversation: (conversation: Conversation) => Promise<void>;
  sendMessage: (data: { channelId?: string; conversationId?: string; content: string; replyToId?: string; attachments?: any[] }) => Promise<any>;
  editMessage: (messageId: string, content: string) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;
  toggleReaction: (messageId: string, emoji: string) => Promise<void>;
  togglePin: (messageId: string) => Promise<void>;
  setupSocketListeners: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  conversations: [],
  activeConversation: null,
  isLoadingMessages: false,
  typingUsers: {},

  loadChannelMessages: async (channelId) => {
    set({ isLoadingMessages: true, messages: [] });
    try {
      const res: any = await api.get(`/messages/channel/${channelId}`);
      set({ messages: res.data || [], isLoadingMessages: false });
    } catch {
      set({ isLoadingMessages: false });
    }
  },

  loadConversations: async () => {
    try {
      const res: any = await api.get('/conversations');
      set({ conversations: res.data || [] });
    } catch (e) {
      console.error(e);
    }
  },

  selectConversation: async (conv) => {
    const prev = get().activeConversation;
    if (prev) {
      socketService.leaveConversation(prev.id);
    }
    set({ activeConversation: conv, isLoadingMessages: true, messages: [] });
    socketService.joinConversation(conv.id);

    try {
      const res: any = await api.get(`/messages/conversation/${conv.id}`);
      set({ messages: res.data || [], isLoadingMessages: false });
    } catch {
      set({ isLoadingMessages: false });
    }
  },

  sendMessage: async (data) => {
    const res: any = await api.post('/messages', data);
    const { message, rewardResult } = res.data;

    if (message) {
      set((state) => {
        if (state.messages.some((m) => m.id === message.id)) return state;
        return { messages: [...state.messages, message] };
      });
    }

    if (rewardResult?.awarded) {
      useAuthStore.getState().updateRewardBalance(rewardResult.currentBalance, rewardResult.newLevel);
    }

    return res.data;
  },

  editMessage: async (messageId, content) => {
    await api.patch(`/messages/${messageId}`, { content });
  },

  deleteMessage: async (messageId) => {
    await api.delete(`/messages/${messageId}`);
    set((state) => ({
      messages: state.messages.filter((m) => m.id !== messageId),
    }));
  },

  toggleReaction: async (messageId, emoji) => {
    await api.post(`/messages/${messageId}/react`, { emoji });
  },

  togglePin: async (messageId) => {
    const res: any = await api.post(`/messages/${messageId}/pin`);
    set((state) => ({
      messages: state.messages.map((m) => (m.id === messageId ? { ...m, isPinned: res.data.isPinned } : m)),
    }));
  },

  setupSocketListeners: () => {
    const bindListeners = (socket: any) => {
      if (!socket) return;

      socket.off('message:new');
      socket.off('message:update');
      socket.off('message:delete');
      socket.off('message:reaction');
      socket.off('user:typing');

      socket.on('message:new', (message: Message) => {
        set((state) => {
          // Prevent duplicate appending
          if (state.messages.some((m) => m.id === message.id)) return state;
          return { messages: [...state.messages, message] };
        });
      });

      socket.on('message:update', (updated: Message) => {
        set((state) => ({
          messages: state.messages.map((m) => (m.id === updated.id ? updated : m)),
        }));
      });

      socket.on('message:delete', ({ messageId }: { messageId: string }) => {
        set((state) => ({
          messages: state.messages.filter((m) => m.id !== messageId),
        }));
      });

      socket.on('message:reaction', ({ messageId, action, reaction, emoji, userId }: any) => {
        set((state) => ({
          messages: state.messages.map((m) => {
            if (m.id !== messageId) return m;
            let newReactions = [...(m.reactions || [])];
            if (action === 'added' && reaction) {
              newReactions.push(reaction);
            } else if (action === 'removed') {
              newReactions = newReactions.filter((r) => !(r.userId === userId && r.emoji === emoji));
            }
            return { ...m, reactions: newReactions };
          }),
        }));
      });

      socket.on('user:typing', (data: { userId: string; username: string; targetId: string; isTyping: boolean }) => {
        set((state) => {
          const currentList = state.typingUsers[data.targetId] || [];
          let updatedList: string[];
          if (data.isTyping) {
            updatedList = Array.from(new Set([...currentList, data.username]));
          } else {
            updatedList = currentList.filter((u) => u !== data.username);
          }
          return {
            typingUsers: { ...state.typingUsers, [data.targetId]: updatedList },
          };
        });
      });
    };

    // Attach to current socket if already exists
    const currentSocket = socketService.getSocket();
    if (currentSocket) {
      bindListeners(currentSocket);
    }

    // Subscribe to future connections and reconnects
    socketService.onConnect((socket) => {
      bindListeners(socket);
    });
  },
}));
