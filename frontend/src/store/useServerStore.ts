import { create } from 'zustand';
import { Server, Channel } from '../types';
import { api } from '../services/api';
import { socketService } from '../services/socket';

interface ServerState {
  servers: Server[];
  activeServer: Server | null;
  activeChannel: Channel | null;
  isLoading: boolean;
  activeView: 'channels' | 'dms' | 'status' | 'rewards' | 'redeem' | 'couple' | 'friends' | 'admin';

  loadServers: () => Promise<void>;
  selectServer: (serverId: string | null) => Promise<void>;
  selectChannel: (channel: Channel | null) => void;
  setActiveView: (view: ServerState['activeView']) => void;
  createServer: (data: { name: string; description?: string; isPublic?: boolean }) => Promise<Server>;
  joinServer: (inviteCode: string) => Promise<void>;
  createChannel: (data: { serverId: string; name: string; type?: 'TEXT' | 'VOICE'; categoryId?: string }) => Promise<Channel>;
}

export const useServerStore = create<ServerState>((set, get) => ({
  servers: [],
  activeServer: null,
  activeChannel: null,
  isLoading: false,
  activeView: 'dms',

  loadServers: async () => {
    set({ isLoading: true });
    try {
      const res: any = await api.get('/servers');
      const servers = res.data || [];
      set({ servers, isLoading: false });

      if (servers.length > 0 && !get().activeServer && get().activeView === 'channels') {
        get().selectServer(servers[0].id);
      }
    } catch {
      set({ isLoading: false });
    }
  },

  selectServer: async (serverId) => {
    if (!serverId) {
      set({ activeServer: null, activeChannel: null });
      return;
    }

    try {
      const res: any = await api.get(`/servers/${serverId}`);
      const serverDetails = res.data;
      set({ activeServer: serverDetails, activeView: 'channels' });

      // Automatically select first text channel
      const allChannels: Channel[] = [
        ...(serverDetails.channels || []),
        ...(serverDetails.categories?.flatMap((c: any) => c.channels) || []),
      ];

      const firstTextChannel = allChannels.find((c) => c.type === 'TEXT') || allChannels[0];
      if (firstTextChannel) {
        get().selectChannel(firstTextChannel);
      }
    } catch (err) {
      console.error('Failed to select server:', err);
    }
  },

  selectChannel: (channel) => {
    const prev = get().activeChannel;
    if (prev) {
      socketService.leaveChannel(prev.id);
    }
    set({ activeChannel: channel });
    if (channel) {
      socketService.joinChannel(channel.id);
    }
  },

  setActiveView: (view) => {
    if (view !== 'channels') {
      const prev = get().activeChannel;
      if (prev) socketService.leaveChannel(prev.id);
      set({ activeView: view, activeChannel: null });
    } else {
      set({ activeView: view });
    }
  },

  createServer: async (data) => {
    const res: any = await api.post('/servers', data);
    const newServer = res.data;
    await get().loadServers();
    await get().selectServer(newServer.id);
    return newServer;
  },

  joinServer: async (inviteCode) => {
    await api.post('/servers/join', { inviteCode });
    await get().loadServers();
  },

  createChannel: async (data) => {
    const res: any = await api.post('/channels', data);
    const channel = res.data;
    if (get().activeServer?.id === data.serverId) {
      await get().selectServer(data.serverId);
    }
    return channel;
  },
}));
