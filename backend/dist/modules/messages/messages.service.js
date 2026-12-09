"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.messagesService = exports.MessagesService = void 0;
const prisma_1 = require("../../utils/prisma");
const rewards_service_1 = require("../rewards/rewards.service");
class MessagesService {
    async getChannelMessages(channelId, userId, limit = 50, cursor) {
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
            throw new Error('Access denied: You are not a member of this server');
        }
        const messages = await prisma_1.prisma.message.findMany({
            where: { channelId },
            take: limit,
            skip: cursor ? 1 : 0,
            cursor: cursor ? { id: cursor } : undefined,
            orderBy: { createdAt: 'desc' },
            include: {
                sender: {
                    include: { profile: true },
                },
                attachments: true,
                receipts: true,
                reactions: {
                    include: {
                        user: { select: { id: true, username: true } },
                    },
                },
                replyTo: {
                    include: {
                        sender: {
                            include: { profile: true },
                        },
                    },
                },
            },
        });
        return messages.reverse();
    }
    async getConversationMessages(conversationId, userId, limit = 50, cursor) {
        const member = await prisma_1.prisma.conversationMember.findUnique({
            where: {
                conversationId_userId: { conversationId, userId },
            },
        });
        if (!member) {
            throw new Error('Access denied: You are not a participant in this conversation');
        }
        const messages = await prisma_1.prisma.message.findMany({
            where: { conversationId },
            take: limit,
            skip: cursor ? 1 : 0,
            cursor: cursor ? { id: cursor } : undefined,
            orderBy: { createdAt: 'desc' },
            include: {
                sender: {
                    include: { profile: true },
                },
                attachments: true,
                receipts: true,
                reactions: {
                    include: {
                        user: { select: { id: true, username: true } },
                    },
                },
                replyTo: {
                    include: {
                        sender: {
                            include: { profile: true },
                        },
                    },
                },
            },
        });
        return messages.reverse();
    }
    async sendMessage(userId, data, ipAddress) {
        if (!data.channelId && !data.conversationId) {
            throw new Error('Must provide either channelId or conversationId');
        }
        if (!data.content && (!data.attachments || data.attachments.length === 0)) {
            throw new Error('Message content or attachment is required');
        }
        // Verify channel access if server channel
        if (data.channelId) {
            const channel = await prisma_1.prisma.channel.findUnique({
                where: { id: data.channelId },
                include: {
                    server: {
                        include: {
                            members: { where: { userId } },
                        },
                    },
                },
            });
            if (!channel || channel.server.members.length === 0) {
                throw new Error('You do not have access to this channel');
            }
        }
        // Verify conversation access if DM
        if (data.conversationId) {
            const member = await prisma_1.prisma.conversationMember.findUnique({
                where: {
                    conversationId_userId: {
                        conversationId: data.conversationId,
                        userId,
                    },
                },
            });
            if (!member) {
                throw new Error('You are not a member of this conversation');
            }
        }
        // Create message with attachments
        const message = await prisma_1.prisma.message.create({
            data: {
                channelId: data.channelId || null,
                conversationId: data.conversationId || null,
                senderId: userId,
                content: data.content || '',
                replyToId: data.replyToId || null,
                attachments: data.attachments?.length
                    ? {
                        create: data.attachments.map((att) => ({
                            fileUrl: att.fileUrl,
                            fileName: att.fileName,
                            fileType: att.fileType,
                            fileSize: att.fileSize,
                        })),
                    }
                    : undefined,
            },
            include: {
                sender: {
                    include: { profile: true },
                },
                attachments: true,
                receipts: true,
                reactions: true,
                replyTo: {
                    include: {
                        sender: {
                            include: { profile: true },
                        },
                    },
                },
            },
        });
        // Update conversation timestamp and unread counts if DM/Group
        let otherMemberIds = [];
        if (data.conversationId) {
            await prisma_1.prisma.conversation.update({
                where: { id: data.conversationId },
                data: { updatedAt: new Date() },
            });
            const otherMembers = await prisma_1.prisma.conversationMember.findMany({
                where: {
                    conversationId: data.conversationId,
                    userId: { not: userId },
                },
                select: { userId: true },
            });
            otherMemberIds = otherMembers.map((m) => m.userId);
            if (otherMemberIds.length > 0) {
                await prisma_1.prisma.conversationMember.updateMany({
                    where: {
                        conversationId: data.conversationId,
                        userId: { in: otherMemberIds },
                    },
                    data: { unreadCount: { increment: 1 } },
                });
            }
        }
        // Evaluate engagement points for sender (anti-abuse checked!)
        const rewardResult = await rewards_service_1.rewardService.processEngagement({
            userId,
            activityType: 'MESSAGE',
            content: data.content,
            referenceId: message.id,
            ipAddress,
        });
        return {
            message,
            rewardResult,
            otherMemberIds,
        };
    }
    async markConversationAsRead(conversationId, userId) {
        const member = await prisma_1.prisma.conversationMember.findUnique({
            where: {
                conversationId_userId: { conversationId, userId },
            },
        });
        if (!member) {
            throw new Error('Access denied: You are not a participant in this conversation');
        }
        await prisma_1.prisma.conversationMember.update({
            where: {
                conversationId_userId: { conversationId, userId },
            },
            data: { unreadCount: 0 },
        });
        const unreadMessages = await prisma_1.prisma.message.findMany({
            where: {
                conversationId,
                senderId: { not: userId },
            },
            select: { id: true },
            take: 100,
            orderBy: { createdAt: 'desc' },
        });
        const now = new Date();
        for (const msg of unreadMessages) {
            await prisma_1.prisma.messageReceipt.upsert({
                where: {
                    messageId_userId: { messageId: msg.id, userId },
                },
                update: { status: 'READ', readAt: now },
                create: { messageId: msg.id, userId, status: 'READ', readAt: now },
            });
        }
        return {
            conversationId,
            readerId: userId,
            messageIds: unreadMessages.map((m) => m.id),
            readAt: now.toISOString(),
        };
    }
    async editMessage(messageId, userId, newContent) {
        const existing = await prisma_1.prisma.message.findUnique({ where: { id: messageId } });
        if (!existing)
            throw new Error('Message not found');
        if (existing.senderId !== userId) {
            throw new Error('You can only edit your own messages');
        }
        const updated = await prisma_1.prisma.message.update({
            where: { id: messageId },
            data: {
                content: newContent,
                isEdited: true,
            },
            include: {
                sender: { include: { profile: true } },
                attachments: true,
                receipts: true,
                reactions: true,
            },
        });
        return updated;
    }
    async deleteMessage(messageId, userId) {
        const existing = await prisma_1.prisma.message.findUnique({
            where: { id: messageId },
            include: {
                channel: {
                    include: {
                        server: {
                            include: {
                                members: { where: { userId } },
                            },
                        },
                    },
                },
            },
        });
        if (!existing)
            throw new Error('Message not found');
        const isAuthor = existing.senderId === userId;
        const isServerMod = existing.channel?.server?.members[0]?.role === 'OWNER' ||
            existing.channel?.server?.members[0]?.role === 'ADMIN' ||
            existing.channel?.server?.members[0]?.role === 'MODERATOR';
        if (!isAuthor && !isServerMod) {
            throw new Error('Permission denied to delete message');
        }
        await prisma_1.prisma.message.delete({ where: { id: messageId } });
        return { id: messageId, channelId: existing.channelId, conversationId: existing.conversationId };
    }
    async toggleReaction(messageId, userId, emoji) {
        const existing = await prisma_1.prisma.messageReaction.findUnique({
            where: {
                messageId_userId_emoji: {
                    messageId,
                    userId,
                    emoji,
                },
            },
        });
        if (existing) {
            await prisma_1.prisma.messageReaction.delete({
                where: { id: existing.id },
            });
            return { action: 'removed', emoji, messageId };
        }
        else {
            const reaction = await prisma_1.prisma.messageReaction.create({
                data: {
                    messageId,
                    userId,
                    emoji,
                },
                include: {
                    user: { select: { id: true, username: true } },
                },
            });
            // Reward reaction activity
            const rewardResult = await rewards_service_1.rewardService.processEngagement({
                userId,
                activityType: 'REACTION',
                referenceId: reaction.id,
            });
            return { action: 'added', reaction, rewardResult };
        }
    }
    async togglePin(messageId, userId) {
        const message = await prisma_1.prisma.message.findUnique({
            where: { id: messageId },
            include: {
                channel: {
                    include: {
                        server: {
                            include: {
                                members: { where: { userId } },
                            },
                        },
                    },
                },
            },
        });
        if (!message)
            throw new Error('Message not found');
        const updated = await prisma_1.prisma.message.update({
            where: { id: messageId },
            data: { isPinned: !message.isPinned },
        });
        return updated;
    }
}
exports.MessagesService = MessagesService;
exports.messagesService = new MessagesService();
