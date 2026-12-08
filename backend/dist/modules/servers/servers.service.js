"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.serversService = exports.ServersService = void 0;
const prisma_1 = require("../../utils/prisma");
class ServersService {
    async createServer(userId, data) {
        const server = await prisma_1.prisma.$transaction(async (tx) => {
            const newServer = await tx.server.create({
                data: {
                    name: data.name,
                    description: data.description || 'Welcome to our LINKORA community server!',
                    iconUrl: data.iconUrl || `https://api.dicebear.com/7.x/identicon/svg?seed=${data.name}`,
                    ownerId: userId,
                    isPublic: data.isPublic ?? false,
                },
            });
            // Create owner member
            await tx.serverMember.create({
                data: {
                    serverId: newServer.id,
                    userId,
                    role: 'OWNER',
                },
            });
            // Create default category
            const textCat = await tx.channelCategory.create({
                data: {
                    serverId: newServer.id,
                    name: 'TEXT CHANNELS',
                    position: 0,
                },
            });
            const voiceCat = await tx.channelCategory.create({
                data: {
                    serverId: newServer.id,
                    name: 'VOICE CHANNELS',
                    position: 1,
                },
            });
            // Create default general text channel
            await tx.channel.create({
                data: {
                    serverId: newServer.id,
                    categoryId: textCat.id,
                    name: 'general',
                    topic: 'General community discussion and earning together!',
                    type: 'TEXT',
                    position: 0,
                },
            });
            // Create default voice channel
            await tx.channel.create({
                data: {
                    serverId: newServer.id,
                    categoryId: voiceCat.id,
                    name: 'Lounge 🎙️',
                    topic: 'Hang out and speak with community members',
                    type: 'VOICE',
                    position: 1,
                },
            });
            return newServer;
        });
        return server;
    }
    async getUserServers(userId) {
        const memberships = await prisma_1.prisma.serverMember.findMany({
            where: { userId },
            include: {
                server: {
                    include: {
                        channels: { orderBy: { position: 'asc' } },
                        categories: { orderBy: { position: 'asc' } },
                        _count: { select: { members: true } },
                    },
                },
            },
            orderBy: { joinedAt: 'asc' },
        });
        return memberships.map((m) => ({
            ...m.server,
            myRole: m.role,
            memberCount: m.server._count.members,
        }));
    }
    async getServerDetails(serverId, userId) {
        const membership = await prisma_1.prisma.serverMember.findUnique({
            where: { serverId_userId: { serverId, userId } },
        });
        if (!membership) {
            throw new Error('You are not a member of this server');
        }
        const server = await prisma_1.prisma.server.findUnique({
            where: { id: serverId },
            include: {
                categories: {
                    orderBy: { position: 'asc' },
                    include: {
                        channels: { orderBy: { position: 'asc' } },
                    },
                },
                channels: {
                    where: { categoryId: null },
                    orderBy: { position: 'asc' },
                },
                members: {
                    include: {
                        user: {
                            include: { profile: true },
                        },
                    },
                },
                roles: { orderBy: { position: 'asc' } },
                _count: { select: { members: true } },
            },
        });
        if (!server)
            throw new Error('Server not found');
        return {
            ...server,
            myRole: membership.role,
        };
    }
    async discoverPublicServers() {
        const servers = await prisma_1.prisma.server.findMany({
            where: { isPublic: true },
            take: 30,
            include: {
                _count: { select: { members: true, channels: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        return servers.map((s) => ({
            ...s,
            memberCount: s._count.members,
            channelCount: s._count.channels,
        }));
    }
    async joinByInvite(inviteCode, userId) {
        const server = await prisma_1.prisma.server.findUnique({
            where: { inviteCode },
        });
        if (!server) {
            throw new Error('Invalid invite code');
        }
        const existingMember = await prisma_1.prisma.serverMember.findUnique({
            where: { serverId_userId: { serverId: server.id, userId } },
        });
        if (existingMember) {
            return { server, alreadyMember: true };
        }
        await prisma_1.prisma.serverMember.create({
            data: {
                serverId: server.id,
                userId,
                role: 'MEMBER',
            },
        });
        return { server, alreadyMember: false };
    }
    async leaveServer(serverId, userId) {
        const server = await prisma_1.prisma.server.findUnique({ where: { id: serverId } });
        if (!server)
            throw new Error('Server not found');
        if (server.ownerId === userId) {
            throw new Error('Server owners cannot leave their server. Transfer ownership or delete it.');
        }
        await prisma_1.prisma.serverMember.delete({
            where: { serverId_userId: { serverId, userId } },
        });
        return true;
    }
}
exports.ServersService = ServersService;
exports.serversService = new ServersService();
