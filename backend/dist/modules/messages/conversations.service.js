"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.conversationsService = exports.ConversationsService = void 0;
const prisma_1 = require("../../utils/prisma");
class ConversationsService {
    async getUserConversations(userId) {
        const memberships = await prisma_1.prisma.conversationMember.findMany({
            where: { userId },
            include: {
                conversation: {
                    include: {
                        members: {
                            include: {
                                user: {
                                    include: { profile: true },
                                },
                            },
                        },
                        messages: {
                            take: 1,
                            orderBy: { createdAt: 'desc' },
                            include: {
                                sender: {
                                    select: { id: true, username: true },
                                },
                            },
                        },
                    },
                },
            },
            orderBy: { conversation: { updatedAt: 'desc' } },
        });
        return memberships.map((m) => {
            const conv = m.conversation;
            const otherMembers = conv.members.filter((mem) => mem.userId !== userId);
            const displayName = conv.type === 'DIRECT'
                ? otherMembers[0]?.user.profile?.displayName || otherMembers[0]?.user.username || 'Direct Message'
                : conv.name || otherMembers.map((om) => om.user.username).join(', ');
            const avatarUrl = conv.type === 'DIRECT'
                ? otherMembers[0]?.user.profile?.avatarUrl
                : conv.iconUrl || 'https://api.dicebear.com/7.x/identicon/svg?seed=' + conv.id;
            return {
                id: conv.id,
                type: conv.type,
                displayName,
                avatarUrl,
                otherMembers: otherMembers.map((om) => ({
                    userId: om.user.id,
                    username: om.user.username,
                    displayName: om.user.profile?.displayName || om.user.username,
                    avatarUrl: om.user.profile?.avatarUrl,
                    presence: om.user.profile?.presence || 'OFFLINE',
                })),
                lastMessage: conv.messages[0] || null,
                unreadCount: m.unreadCount,
                updatedAt: conv.updatedAt,
            };
        });
    }
    async getOrCreateDirectConversation(userId, targetUserId) {
        if (userId === targetUserId) {
            throw new Error('Cannot create a direct conversation with yourself');
        }
        // Find existing direct conversation between these two users
        const existing = await prisma_1.prisma.conversation.findFirst({
            where: {
                type: 'DIRECT',
                AND: [
                    { members: { some: { userId } } },
                    { members: { some: { userId: targetUserId } } },
                ],
            },
            include: {
                members: {
                    include: {
                        user: { include: { profile: true } },
                    },
                },
            },
        });
        if (existing) {
            return existing;
        }
        // Create new direct conversation
        const newConv = await prisma_1.prisma.conversation.create({
            data: {
                type: 'DIRECT',
                members: {
                    create: [{ userId }, { userId: targetUserId }],
                },
            },
            include: {
                members: {
                    include: {
                        user: { include: { profile: true } },
                    },
                },
            },
        });
        return newConv;
    }
    async createGroupConversation(userId, name, memberIds) {
        const allMembers = Array.from(new Set([userId, ...memberIds]));
        const conv = await prisma_1.prisma.conversation.create({
            data: {
                type: 'GROUP',
                name,
                members: {
                    create: allMembers.map((mId) => ({ userId: mId })),
                },
            },
            include: {
                members: {
                    include: {
                        user: { include: { profile: true } },
                    },
                },
            },
        });
        return conv;
    }
}
exports.ConversationsService = ConversationsService;
exports.conversationsService = new ConversationsService();
