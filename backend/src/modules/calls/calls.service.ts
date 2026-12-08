import { prisma } from '../../utils/prisma';
import { config } from '../../config';

export class CallsService {
  getIceServers() {
    const iceServers = config.stunServers.map((url) => ({
      urls: url.trim(),
    }));

    return {
      iceServers: [
        ...iceServers,
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
      ],
    };
  }

  async getChannelActiveCall(channelId: string) {
    const activeSessions = await prisma.voiceSession.findMany({
      where: {
        channelId,
        leftAt: null,
      },
      include: {
        user: { include: { profile: true } },
      },
    });

    return activeSessions.map((s) => ({
      userId: s.userId,
      peerId: s.peerId,
      username: s.user.username,
      displayName: s.user.profile?.displayName || s.user.username,
      avatarUrl: s.user.profile?.avatarUrl,
      isMuted: s.isMuted,
      isDeafened: s.isDeafened,
      isVideoOn: s.isVideoOn,
      isScreenSharing: s.isScreenSharing,
      joinedAt: s.joinedAt,
    }));
  }
}

export const callsService = new CallsService();
