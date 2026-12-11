"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.conversationsService = exports.ConversationsService = void 0;
const prisma_1 = require("../../utils/prisma");
class ConversationsService {
    formatConversation(conv, userId, unreadCount = 0) {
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
            members: conv.members || [],
            otherMembers: otherMembers.map((om) => ({
                userId: om.user.id,
                username: om.user.username,
                displayName: om.user.profile?.displayName || om.user.username,
                avatarUrl: om.user.profile?.avatarUrl,
                presence: om.user.profile?.presence || 'OFFLINE',
            })),
            lastMessage: conv.messages?.[0] || null,
            unreadCount,
            updatedAt: conv.updatedAt,
        };
    }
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
        return memberships.map((m) => this.formatConversation(m.conversation, userId, m.unreadCount));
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
                messages: {
                    take: 1,
                    orderBy: { createdAt: 'desc' },
                    include: {
                        sender: { select: { id: true, username: true } },
                    },
                },
            },
        });
        if (existing) {
            const myMembership = existing.members.find((m) => m.userId === userId);
            return this.formatConversation(existing, userId, myMembership?.unreadCount || 0);
        }
        // Security Check: Can only initiate a new DM with an accepted contact/friend
        const friendship = await prisma_1.prisma.friendship.findFirst({
            where: {
                status: 'ACCEPTED',
                OR: [
                    { senderId: userId, receiverId: targetUserId },
                    { senderId: targetUserId, receiverId: userId },
                ],
            },
        });
        if (!friendship) {
            throw new Error('Security restriction: You can only message accepted contacts or people who joined via your invite link.');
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
                messages: {
                    take: 1,
                    orderBy: { createdAt: 'desc' },
                    include: {
                        sender: { select: { id: true, username: true } },
                    },
                },
            },
        });
        return this.formatConversation(newConv, userId, 0);
    }
    async createGroupConversation(userId, name, memberIds) {
        const otherIds = Array.from(new Set(memberIds.filter((id) => id !== userId)));
        if (otherIds.length > 0) {
            const acceptedFriendships = await prisma_1.prisma.friendship.findMany({
                where: {
                    status: 'ACCEPTED',
                    OR: [
                        { senderId: userId, receiverId: { in: otherIds } },
                        { receiverId: userId, senderId: { in: otherIds } },
                    ],
                },
            });
            const allowedSet = new Set(acceptedFriendships.map((f) => (f.senderId === userId ? f.receiverId : f.senderId)));
            if (otherIds.some((id) => !allowedSet.has(id))) {
                throw new Error('Security restriction: Group chats can only include your accepted contacts.');
            }
        }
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
                messages: {
                    take: 1,
                    orderBy: { createdAt: 'desc' },
                    include: {
                        sender: { select: { id: true, username: true } },
                    },
                },
            },
        });
        return this.formatConversation(conv, userId, 0);
    }
    async getFormattedConversationForUser(conversationId, userId) {
        const conv = await prisma_1.prisma.conversation.findUnique({
            where: { id: conversationId },
            include: {
                members: {
                    include: {
                        user: { include: { profile: true } },
                    },
                },
                messages: {
                    take: 1,
                    orderBy: { createdAt: 'desc' },
                    include: {
                        sender: { select: { id: true, username: true } },
                    },
                },
            },
        });
        if (!conv)
            return null;
        const myMembership = conv.members.find((m) => m.userId === userId);
        return this.formatConversation(conv, userId, myMembership?.unreadCount || 0);
    }
    async markConversationRead(conversationId, userId) {
        const membership = await prisma_1.prisma.conversationMember.findUnique({
            where: {
                conversationId_userId: { conversationId, userId },
            },
        });
        if (!membership) {
            throw new Error('Not a member of this conversation');
        }
        await prisma_1.prisma.conversationMember.update({
            where: { id: membership.id },
            data: { unreadCount: 0 },
        });
        const convMessages = await prisma_1.prisma.message.findMany({
            where: { conversationId, senderId: { not: userId } },
            select: { id: true },
        });
        const msgIds = convMessages.map((m) => m.id);
        if (msgIds.length > 0) {
            await prisma_1.prisma.messageReceipt.updateMany({
                where: {
                    messageId: { in: msgIds },
                    userId,
                    status: { not: 'READ' },
                },
                data: {
                    status: 'READ',
                    readAt: new Date(),
                },
            });
        }
        const members = await prisma_1.prisma.conversationMember.findMany({
            where: { conversationId },
            select: { userId: true },
        });
        return {
            conversationId,
            readerId: userId,
            memberIds: members.map((m) => m.userId),
        };
    }
}
exports.ConversationsService = ConversationsService;
exports.conversationsService = new ConversationsService();
