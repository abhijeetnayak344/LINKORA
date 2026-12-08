"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SocketManager = void 0;
const socket_io_1 = require("socket.io");
const redis_adapter_1 = require("@socket.io/redis-adapter");
const ioredis_1 = __importDefault(require("ioredis"));
const jwt_1 = require("../utils/jwt");
const prisma_1 = require("../utils/prisma");
const config_1 = require("../config");
class SocketManager {
    io;
    // Maps userId -> Set of active socketIds
    userSockets = new Map();
    // Maps channelId -> Set of voice participants { userId, peerId, isMuted, isDeafened, isVideoOn, isScreenSharing }
    voiceRooms = new Map();
    redisPub;
    redisSub;
    constructor(server, clientUrl) {
        this.io = new socket_io_1.Server(server, {
            cors: {
                origin: (origin, callback) => {
                    // Allow clientUrl and common dev/Vercel preview URLs
                    if (!origin || origin === clientUrl || origin.endsWith('.vercel.app') || origin === 'http://localhost:3000' || origin === 'http://localhost:5000') {
                        callback(null, true);
                    }
                    else {
                        callback(null, true); // Permissive for preview/custom domains
                    }
                },
                methods: ['GET', 'POST'],
                credentials: true,
            },
            pingTimeout: 60000,
        });
        this.initRedisAdapter();
        this.setupAuthMiddleware();
        this.setupEventHandlers();
    }
    initRedisAdapter() {
        if (config_1.config.redis.enabled) {
            try {
                console.log('🔄 Initializing Socket.IO Redis Adapter with:', config_1.config.redis.url);
                this.redisPub = new ioredis_1.default(config_1.config.redis.url, {
                    lazyConnect: true,
                    retryStrategy: (times) => (times > 3 ? null : Math.min(times * 100, 3000)),
                });
                this.redisSub = this.redisPub.duplicate();
                Promise.all([this.redisPub.connect(), this.redisSub.connect()])
                    .then(() => {
                    this.io.adapter((0, redis_adapter_1.createAdapter)(this.redisPub, this.redisSub));
                    console.log('✅ Socket.IO Redis Adapter active for horizontal multi-instance scaling.');
                })
                    .catch((err) => {
                    console.warn('⚠️ Redis connection failed. Falling back to in-memory Socket.IO adapter:', err.message);
                });
            }
            catch (err) {
                console.warn('⚠️ Could not initialize Redis adapter:', err.message);
            }
        }
    }
    setupAuthMiddleware() {
        this.io.use((socket, next) => {
            const token = socket.handshake.auth?.token ||
                socket.handshake.headers?.authorization?.replace('Bearer ', '');
            if (!token) {
                return next(new Error('Authentication required for WebSocket connection'));
            }
            try {
                const payload = (0, jwt_1.verifyAccessToken)(token);
                socket.userId = payload.userId;
                socket.username = payload.username;
                next();
            }
            catch (err) {
                next(new Error('Invalid token'));
            }
        });
    }
    setupEventHandlers() {
        this.io.on('connection', async (socket) => {
            const userId = socket.userId;
            const username = socket.username;
            // Track connection
            if (!this.userSockets.has(userId)) {
                this.userSockets.set(userId, new Set());
            }
            this.userSockets.get(userId).add(socket.id);
            // Join individual user room for direct notifications
            socket.join(`user:${userId}`);
            // Broadcast user presence: ONLINE
            this.broadcastPresence(userId, 'ONLINE');
            // Update user presence in DB
            await prisma_1.prisma.userProfile.updateMany({
                where: { userId },
                data: { presence: 'ONLINE' },
            }).catch(() => { });
            // --- Room / Channel Join & Leave with Membership Verification ---
            socket.on('channel:join', async (channelId) => {
                // Verify channel membership
                const channel = await prisma_1.prisma.channel.findUnique({
                    where: { id: channelId },
                    include: {
                        server: {
                            include: {
                                members: { where: { userId } },
                            },
                        },
                    },
                });
                if (channel && channel.server.members.length > 0) {
                    socket.join(`channel:${channelId}`);
                }
            });
            socket.on('channel:leave', (channelId) => {
                socket.leave(`channel:${channelId}`);
            });
            socket.on('conversation:join', async (conversationId) => {
                // Verify conversation membership
                const member = await prisma_1.prisma.conversationMember.findUnique({
                    where: {
                        conversationId_userId: { conversationId, userId },
                    },
                });
                if (member) {
                    socket.join(`conversation:${conversationId}`);
                }
            });
            socket.on('conversation:leave', (conversationId) => {
                socket.leave(`conversation:${conversationId}`);
            });
            // --- Typing Indicators ---
            socket.on('typing:start', (data) => {
                const room = `${data.targetType}:${data.targetId}`;
                socket.to(room).emit('user:typing', {
                    userId,
                    username,
                    targetType: data.targetType,
                    targetId: data.targetId,
                    isTyping: true,
                });
            });
            socket.on('typing:stop', (data) => {
                const room = `${data.targetType}:${data.targetId}`;
                socket.to(room).emit('user:typing', {
                    userId,
                    username,
                    targetType: data.targetType,
                    targetId: data.targetId,
                    isTyping: false,
                });
            });
            // --- WebRTC Voice & Video Signaling ---
            socket.on('voice:join', async (data) => {
                const { channelId } = data;
                const peerId = data.peerId || socket.id;
                // Verify channel access
                const channel = await prisma_1.prisma.channel.findUnique({
                    where: { id: channelId },
                    include: {
                        server: {
                            include: {
                                members: { where: { userId } },
                            },
                        },
                    },
                });
                if (!channel || channel.server.members.length === 0) {
                    return;
                }
                socket.join(`voice:${channelId}`);
                if (!this.voiceRooms.has(channelId)) {
                    this.voiceRooms.set(channelId, new Map());
                }
                const participant = {
                    userId,
                    username,
                    socketId: socket.id,
                    peerId,
                    isMuted: false,
                    isDeafened: false,
                    isVideoOn: false,
                    isScreenSharing: false,
                    joinedAt: new Date().toISOString(),
                };
                const room = this.voiceRooms.get(channelId);
                room.set(userId, participant);
                // Record voice session in DB
                await prisma_1.prisma.voiceSession.create({
                    data: {
                        channelId,
                        userId,
                        peerId,
                    },
                }).catch(() => { });
                // Inform existing participants in voice room
                const existingParticipants = Array.from(room.values());
                socket.emit('voice:participants', {
                    channelId,
                    participants: existingParticipants,
                });
                socket.to(`voice:${channelId}`).emit('voice:user-joined', {
                    channelId,
                    participant,
                });
            });
            // WebRTC Signal Relay (SDP offer/answer and ICE candidates)
            socket.on('voice:signal', (data) => {
                this.io.to(data.targetSocketId).emit('voice:signal', {
                    senderSocketId: socket.id,
                    senderUserId: userId,
                    signal: data.signal,
                    channelId: data.channelId,
                });
            });
            // Voice controls: mute / deafen / camera / screen-share
            socket.on('voice:state', (data) => {
                const room = this.voiceRooms.get(data.channelId);
                if (room && room.has(userId)) {
                    const participant = room.get(userId);
                    if (data.isMuted !== undefined)
                        participant.isMuted = data.isMuted;
                    if (data.isDeafened !== undefined)
                        participant.isDeafened = data.isDeafened;
                    if (data.isVideoOn !== undefined)
                        participant.isVideoOn = data.isVideoOn;
                    if (data.isScreenSharing !== undefined)
                        participant.isScreenSharing = data.isScreenSharing;
                    this.io.to(`voice:${data.channelId}`).emit('voice:state-updated', {
                        channelId: data.channelId,
                        userId,
                        state: participant,
                    });
                }
            });
            // Active Speaker Indicator
            socket.on('voice:speaking', (data) => {
                socket.to(`voice:${data.channelId}`).emit('voice:speaking', {
                    channelId: data.channelId,
                    userId,
                    isSpeaking: data.isSpeaking,
                });
            });
            // Voice Leave
            socket.on('voice:leave', (channelId) => {
                this.handleVoiceLeave(socket, channelId, userId);
            });
            // Disconnect
            socket.on('disconnect', async () => {
                const sockets = this.userSockets.get(userId);
                if (sockets) {
                    sockets.delete(socket.id);
                    if (sockets.size === 0) {
                        this.userSockets.delete(userId);
                        this.broadcastPresence(userId, 'OFFLINE');
                        await prisma_1.prisma.userProfile.updateMany({
                            where: { userId },
                            data: { presence: 'OFFLINE' },
                        }).catch(() => { });
                    }
                }
                // Clean up any voice rooms user was in
                for (const [channelId, room] of this.voiceRooms.entries()) {
                    if (room.has(userId)) {
                        this.handleVoiceLeave(socket, channelId, userId);
                    }
                }
            });
        });
    }
    handleVoiceLeave(socket, channelId, userId) {
        socket.leave(`voice:${channelId}`);
        const room = this.voiceRooms.get(channelId);
        if (room && room.has(userId)) {
            room.delete(userId);
            this.io.to(`voice:${channelId}`).emit('voice:user-left', {
                channelId,
                userId,
            });
            if (room.size === 0) {
                this.voiceRooms.delete(channelId);
            }
        }
        // Update voice session leftAt
        prisma_1.prisma.voiceSession.updateMany({
            where: { channelId, userId, leftAt: null },
            data: { leftAt: new Date() },
        }).catch(() => { });
    }
    broadcastPresence(userId, presence) {
        this.io.emit('user:presence', { userId, presence });
    }
    emitToUser(userId, event, data) {
        this.io.to(`user:${userId}`).emit(event, data);
    }
    emitToChannel(channelId, event, data) {
        this.io.to(`channel:${channelId}`).emit(event, data);
    }
    emitToConversation(conversationId, event, data) {
        this.io.to(`conversation:${conversationId}`).emit(event, data);
    }
    emitGlobal(event, data) {
        this.io.emit(event, data);
    }
    getIO() {
        return this.io;
    }
}
exports.SocketManager = SocketManager;
