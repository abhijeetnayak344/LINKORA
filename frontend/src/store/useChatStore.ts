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
  startDirectChat: (targetUserId: string) => Promise<Conversation>;
  createGroupChat: (name: string, memberIds: string[]) => Promise<Conversation>;
  markConversationRead: (conversationId: string) => Promise<void>;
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
    set({ isLoadingMessages: true, messages: [], activeConversation: null });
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
    if (prev && prev.id !== conv.id) {
      socketService.leaveConversation(prev.id);
    }
    set((state) => ({
      activeConversation: conv,
      isLoadingMessages: true,
      messages: [],
      conversations: state.conversations.map((c) =>
        c.id === conv.id ? { ...c, unreadCount: 0 } : c
      ),
    }));
    socketService.joinConversation(conv.id);

    try {
      const res: any = await api.get(`/messages/conversation/${conv.id}`);
      set({ messages: res.data || [], isLoadingMessages: false });
      get().markConversationRead(conv.id);
    } catch {
      set({ isLoadingMessages: false });
    }
  },

  startDirectChat: async (targetUserId) => {
    const res: any = await api.post('/conversations/direct', { targetUserId });
    const conv: Conversation = res.data;
    await get().loadConversations();
    await get().selectConversation(conv);
    return conv;
  },

  createGroupChat: async (name, memberIds) => {
    const res: any = await api.post('/conversations/group', { name, memberIds });
    const conv: Conversation = res.data;
    await get().loadConversations();
    await get().selectConversation(conv);
    return conv;
  },

  markConversationRead: async (conversationId) => {
    try {
      await api.post(`/messages/conversation/${conversationId}/read`);
    } catch {}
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
      socket.off('conversation:new');
      socket.off('conversation:message');
      socket.off('conversation:read');
      socket.off('user:presence');

      socket.on('message:new', (message: Message) => {
        set((state) => {
          if (state.messages.some((m) => m.id === message.id)) return state;
          if (message.conversationId && state.activeConversation?.id !== message.conversationId) {
            return state;
          }
          return { messages: [...state.messages, message] };
        });

        const activeConv = get().activeConversation;
        const currentUserId = useAuthStore.getState().user?.id;
        if (
          message.conversationId &&
          activeConv?.id === message.conversationId &&
          message.senderId !== currentUserId
        ) {
          get().markConversationRead(message.conversationId);
        }
      });

      socket.on('conversation:new', (conv: Conversation) => {
        set((state) => {
          if (state.conversations.some((c) => c.id === conv.id)) return state;
          return { conversations: [conv, ...state.conversations] };
        });
      });

      socket.on('conversation:message', ({ conversationId, message, isOwn }: { conversationId: string; message: Message; isOwn: boolean }) => {
        const exists = get().conversations.some((c) => c.id === conversationId);
        if (!exists) {
          get().loadConversations();
        }
        set((state) => {
          const isCurrentlyOpen = state.activeConversation?.id === conversationId;
          const updatedConversations = state.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  lastMessage: message,
                  updatedAt: message.createdAt,
                  unreadCount: isOwn || isCurrentlyOpen ? 0 : (c.unreadCount || 0) + 1,
                }
              : c
          );
          updatedConversations.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

          let updatedMessages = state.messages;
          if (isCurrentlyOpen && !state.messages.some((m) => m.id === message.id)) {
            updatedMessages = [...state.messages, message];
          }

          return {
            conversations: updatedConversations,
            messages: updatedMessages,
          };
        });
      });

      socket.on('user:presence', ({ userId, presence }: { userId: string; presence: 'ONLINE' | 'IDLE' | 'DND' | 'OFFLINE' }) => {
        set((state) => ({
          conversations: state.conversations.map((conv) => ({
            ...conv,
            otherMembers: conv.otherMembers.map((m) =>
              m.userId === userId ? { ...m, presence } : m
            ),
          })),
          activeConversation: state.activeConversation
            ? {
                ...state.activeConversation,
                otherMembers: state.activeConversation.otherMembers.map((m) =>
                  m.userId === userId ? { ...m, presence } : m
                ),
              }
            : null,
        }));
      });

      socket.on('conversation:read', ({ conversationId, readerId, messageIds, readAt }: { conversationId: string; readerId: string; messageIds: string[]; readAt: string }) => {
        set((state) => {
          if (state.activeConversation?.id !== conversationId) return state;
          return {
            messages: state.messages.map((m) => {
              if (!messageIds.includes(m.id)) return m;
              const existingReceipts = m.receipts || [];
              const filtered = existingReceipts.filter((r) => r.userId !== readerId);
              return {
                ...m,
                receipts: [
                  ...filtered,
                  { id: `${m.id}-${readerId}`, messageId: m.id, userId: readerId, status: 'READ', readAt },
                ],
              };
            }),
          };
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
