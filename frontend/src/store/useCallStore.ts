import { create } from 'zustand';
import { VoiceParticipant } from '../types';
import { socketService } from '../services/socket';
import { webrtcManager } from '../services/webrtc';
import { useAuthStore } from './useAuthStore';

interface CallState {
  activeVoiceChannelId: string | null;
  activeVoiceChannelName: string | null;
  activeServerName: string | null;
  participants: VoiceParticipant[];
  isMuted: boolean;
  isDeafened: boolean;
  isVideoOn: boolean;
  isScreenSharing: boolean;
  isSpeaking: boolean;
  remoteStreams: { [userId: string]: MediaStream };

  joinVoiceRoom: (channelId: string, channelName: string, serverName: string) => Promise<void>;
  leaveVoiceRoom: () => void;
  toggleMute: () => void;
  toggleDeafen: () => void;
  toggleVideo: () => Promise<void>;
  toggleScreenShare: () => Promise<void>;
  setupSocketListeners: () => void;
}

export const useCallStore = create<CallState>((set, get) => ({
  activeVoiceChannelId: null,
  activeVoiceChannelName: null,
  activeServerName: null,
  participants: [],
  isMuted: false,
  isDeafened: false,
  isVideoOn: false,
  isScreenSharing: false,
  isSpeaking: false,
  remoteStreams: {},

  joinVoiceRoom: async (channelId, channelName, serverName) => {
    // Leave previous if any
    if (get().activeVoiceChannelId) {
      get().leaveVoiceRoom();
    }

    set({
      activeVoiceChannelId: channelId,
      activeVoiceChannelName: channelName,
      activeServerName: serverName,
      participants: [],
      remoteStreams: {},
    });

    const socket = socketService.getSocket();
    if (!socket) return;

    // Initialize local WebRTC stream
    await webrtcManager.initLocalStream(get().isVideoOn);

    webrtcManager.setCallbacks(
      (userId, stream) => {
        set((state) => ({
          remoteStreams: { ...state.remoteStreams, [userId]: stream },
        }));
      },
      (isSpeaking) => {
        set({ isSpeaking });
        socket.emit('voice:speaking', { channelId, isSpeaking });
      }
    );

    // Join voice room via socket
    socket.emit('voice:join', { channelId, peerId: socket.id });
  },

  leaveVoiceRoom: () => {
    const { activeVoiceChannelId } = get();
    if (activeVoiceChannelId) {
      socketService.getSocket()?.emit('voice:leave', activeVoiceChannelId);
    }

    webrtcManager.cleanup();

    set({
      activeVoiceChannelId: null,
      activeVoiceChannelName: null,
      activeServerName: null,
      participants: [],
      remoteStreams: {},
      isVideoOn: false,
      isScreenSharing: false,
      isSpeaking: false,
    });
  },

  toggleMute: () => {
    const next = !get().isMuted;
    set({ isMuted: next });
    webrtcManager.setAudioEnabled(!next);

    const { activeVoiceChannelId } = get();
    if (activeVoiceChannelId) {
      socketService.getSocket()?.emit('voice:state', {
        channelId: activeVoiceChannelId,
        isMuted: next,
      });
    }
  },

  toggleDeafen: () => {
    const next = !get().isDeafened;
    set({ isDeafened: next });

    // When deafened, also mute mic
    if (next) {
      set({ isMuted: true });
      webrtcManager.setAudioEnabled(false);
    }

    const { activeVoiceChannelId } = get();
    if (activeVoiceChannelId) {
      socketService.getSocket()?.emit('voice:state', {
        channelId: activeVoiceChannelId,
        isDeafened: next,
        isMuted: next ? true : get().isMuted,
      });
    }
  },

  toggleVideo: async () => {
    const next = !get().isVideoOn;
    set({ isVideoOn: next });
    await webrtcManager.setVideoEnabled(next);

    const { activeVoiceChannelId } = get();
    if (activeVoiceChannelId) {
      socketService.getSocket()?.emit('voice:state', {
        channelId: activeVoiceChannelId,
        isVideoOn: next,
      });
    }
  },

  toggleScreenShare: async () => {
    const next = !get().isScreenSharing;
    const stream = await webrtcManager.toggleScreenShare(next);
    set({ isScreenSharing: Boolean(stream) });

    const { activeVoiceChannelId } = get();
    if (activeVoiceChannelId) {
      socketService.getSocket()?.emit('voice:state', {
        channelId: activeVoiceChannelId,
        isScreenSharing: Boolean(stream),
      });
    }
  },

  setupSocketListeners: () => {
    const bindListeners = (socket: any) => {
      if (!socket) return;

      socket.off('voice:participants');
      socket.off('voice:user-joined');
      socket.off('voice:user-left');
      socket.off('voice:state-updated');
      socket.off('voice:speaking');

      socket.on('voice:participants', async ({ participants }: { participants: VoiceParticipant[] }) => {
        set({ participants });
        const currentUserId = useAuthStore.getState().user?.id;
        const { activeVoiceChannelId } = get();

        // Initiate WebRTC connection to each existing participant
        for (const p of participants) {
          if (p.userId !== currentUserId && activeVoiceChannelId) {
            await webrtcManager.connectToPeer(p.socketId, p.userId, activeVoiceChannelId, true);
          }
        }
      });

      socket.on('voice:user-joined', ({ participant }: { participant: VoiceParticipant }) => {
        set((state) => {
          if (state.participants.some((p) => p.userId === participant.userId)) return state;
          return { participants: [...state.participants, participant] };
        });
      });

      socket.on('voice:user-left', ({ userId }: { userId: string }) => {
        set((state) => ({
          participants: state.participants.filter((p) => p.userId !== userId),
        }));
      });

      socket.on('voice:state-updated', ({ userId, state: newState }: any) => {
        set((state) => ({
          participants: state.participants.map((p) => (p.userId === userId ? { ...p, ...newState } : p)),
        }));
      });

      socket.on('voice:speaking', ({ userId, isSpeaking }: { userId: string; isSpeaking: boolean }) => {
        set((state) => ({
          participants: state.participants.map((p) => (p.userId === userId ? { ...p, isSpeaking } : p)),
        }));
      });
    };

    const currentSocket = socketService.getSocket();
    if (currentSocket) {
      bindListeners(currentSocket);
    }

    socketService.onConnect((socket) => {
      bindListeners(socket);
    });
  },
}));
