import { io, Socket } from 'socket.io-client';

class SocketService {
  private socket: Socket | null = null;
  private connectCallbacks: Set<(socket: Socket) => void> = new Set();
  private currentChannelId: string | null = null;
  private currentConversationId: string | null = null;

  connect(): Socket {
    if (this.socket && this.socket.connected) {
      return this.socket;
    }

    const token = localStorage.getItem('linkora_access_token');
    if (!token) {
      console.warn('Cannot connect socket: No access token found');
      return null as any;
    }

    // Determine target socket URL
    let socketUrl = (import.meta.env.VITE_SOCKET_URL as string);
    if (!socketUrl) {
      if (typeof window !== 'undefined' && (window.location.port === '3000' || window.location.hostname === 'localhost')) {
        // Direct connection to local backend to bypass dev proxy websocket drops
        socketUrl = 'http://localhost:5000';
      } else if (import.meta.env.VITE_API_URL) {
        socketUrl = (import.meta.env.VITE_API_URL as string).replace(/\/api\/?$/, '');
      } else {
        socketUrl = '/';
      }
    }

    if (this.socket) {
      this.socket.disconnect();
    }

    this.socket = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 15,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('⚡ Connected to LINKORA Real-Time Gateway:', this.socket?.id);

      // Re-join active channel if any
      if (this.currentChannelId) {
        this.socket?.emit('channel:join', this.currentChannelId);
      }

      // Re-join active conversation if any
      if (this.currentConversationId) {
        this.socket?.emit('conversation:join', this.currentConversationId);
      }

      // Notify all registered listener subscribers
      if (this.socket) {
        this.connectCallbacks.forEach((cb) => cb(this.socket!));
      }
    });

    this.socket.on('disconnect', (reason) => {
      console.log('🔌 Disconnected from LINKORA Real-Time Gateway:', reason);
    });

    this.socket.on('connect_error', (err) => {
      console.warn('Socket connection error:', err.message);
    });

    return this.socket;
  }

  onConnect(cb: (socket: Socket) => void) {
    this.connectCallbacks.add(cb);
    if (this.socket && this.socket.connected) {
      cb(this.socket);
    }
    return () => {
      this.connectCallbacks.delete(cb);
    };
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  getSocket(): Socket | null {
    return this.socket;
  }

  joinChannel(channelId: string) {
    this.currentChannelId = channelId;
    this.socket?.emit('channel:join', channelId);
  }

  leaveChannel(channelId: string) {
    if (this.currentChannelId === channelId) {
      this.currentChannelId = null;
    }
    this.socket?.emit('channel:leave', channelId);
  }

  joinConversation(conversationId: string) {
    this.currentConversationId = conversationId;
    this.socket?.emit('conversation:join', conversationId);
  }

  leaveConversation(conversationId: string) {
    if (this.currentConversationId === conversationId) {
      this.currentConversationId = null;
    }
    this.socket?.emit('conversation:leave', conversationId);
  }

  startTyping(targetType: 'channel' | 'conversation', targetId: string) {
    this.socket?.emit('typing:start', { targetType, targetId });
  }

  stopTyping(targetType: 'channel' | 'conversation', targetId: string) {
    this.socket?.emit('typing:stop', { targetType, targetId });
  }
}

export const socketService = new SocketService();
