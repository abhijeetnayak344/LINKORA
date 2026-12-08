"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.channelsService = exports.ChannelsService = void 0;
const prisma_1 = require("../../utils/prisma");
class ChannelsService {
    async createChannel(userId, data) {
        // Check user is admin/owner/moderator
        const member = await prisma_1.prisma.serverMember.findUnique({
            where: { serverId_userId: { serverId: data.serverId, userId } },
        });
        if (!member || (member.role !== 'OWNER' && member.role !== 'ADMIN' && member.role !== 'MODERATOR')) {
            throw new Error('You do not have permission to create channels in this server');
        }
        // Format channel name (lowercase, no spaces, hyphens)
        const formattedName = data.name.trim().toLowerCase().replace(/\s+/g, '-');
        const channel = await prisma_1.prisma.channel.create({
            data: {
                serverId: data.serverId,
                categoryId: data.categoryId || null,
                name: formattedName,
                topic: data.topic,
                type: data.type || 'TEXT',
                isPrivate: data.isPrivate || false,
            },
        });
        return channel;
    }
    async getChannel(channelId, userId) {
        const channel = await prisma_1.prisma.channel.findUnique({
            where: { id: channelId },
            include: {
                server: {
                    include: {
                        members: {
                            where: { userId },
                        },
                    },
                },
            },
        });
        if (!channel || channel.server.members.length === 0) {
            throw new Error('Channel not found or access denied');
        }
        return channel;
    }
    async deleteChannel(channelId, userId) {
        const channel = await prisma_1.prisma.channel.findUnique({
            where: { id: channelId },
            include: {
                server: {
                    include: {
                        members: {
                            where: { userId },
                        },
                    },
                },
            },
        });
        if (!channel)
            throw new Error('Channel not found');
        const memberRole = channel.server.members[0]?.role;
        if (memberRole !== 'OWNER' && memberRole !== 'ADMIN') {
            throw new Error('Only server owners and administrators can delete channels');
        }
        await prisma_1.prisma.channel.delete({ where: { id: channelId } });
        return true;
    }
}
exports.ChannelsService = ChannelsService;
exports.channelsService = new ChannelsService();
