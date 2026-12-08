"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.callsService = exports.CallsService = void 0;
const prisma_1 = require("../../utils/prisma");
const config_1 = require("../../config");
class CallsService {
    getIceServers() {
        const iceServers = config_1.config.stunServers.map((url) => ({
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
    async getChannelActiveCall(channelId) {
        const activeSessions = await prisma_1.prisma.voiceSession.findMany({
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
exports.CallsService = CallsService;
exports.callsService = new CallsService();
