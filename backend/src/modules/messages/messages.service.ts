import { prisma } from '../../utils/prisma';
import { rewardService } from '../rewards/rewards.service';

export class MessagesService {
  async getChannelMessages(channelId: string, userId: string, limit: number = 50, cursor?: string) {
    const channel = await prisma.channel.findUnique({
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

    const messages = await prisma.message.findMany({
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

  async getConversationMessages(conversationId: string, userId: string, limit: number = 50, cursor?: string) {
    const member = await prisma.conversationMember.findUnique({
      where: {
        conversationId_userId: { conversationId, userId },
      },
    });

    if (!member) {
      throw new Error('Access denied: You are not a participant in this conversation');
    }

    const messages = await prisma.message.findMany({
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

  async sendMessage(
    userId: string,
    data: {
      channelId?: string;
      conversationId?: string;
      content: string;
      replyToId?: string;
      attachments?: { fileUrl: string; fileName: string; fileType: string; fileSize: number }[];
    },
    ipAddress?: string
  ) {
    if (!data.channelId && !data.conversationId) {
      throw new Error('Must provide either channelId or conversationId');
    }

    if (!data.content && (!data.attachments || data.attachments.length === 0)) {
      throw new Error('Message content or attachment is required');
    }

    // Verify channel access if server channel
    if (data.channelId) {
      const channel = await prisma.channel.findUnique({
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
      const member = await prisma.conversationMember.findUnique({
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
    const message = await prisma.message.create({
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

    // Evaluate engagement points for sender (anti-abuse checked!)
    const rewardResult = await rewardService.processEngagement({
      userId,
      activityType: 'MESSAGE',
      content: data.content,
      referenceId: message.id,
      ipAddress,
    });

    return {
      message,
      rewardResult,
    };
  }

  async editMessage(messageId: string, userId: string, newContent: string) {
    const existing = await prisma.message.findUnique({ where: { id: messageId } });
    if (!existing) throw new Error('Message not found');

    if (existing.senderId !== userId) {
      throw new Error('You can only edit your own messages');
    }

    const updated = await prisma.message.update({
      where: { id: messageId },
      data: {
        content: newContent,
        isEdited: true,
      },
      include: {
        sender: { include: { profile: true } },
        attachments: true,
        reactions: true,
      },
    });

    return updated;
  }

  async deleteMessage(messageId: string, userId: string) {
    const existing = await prisma.message.findUnique({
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

    if (!existing) throw new Error('Message not found');

    const isAuthor = existing.senderId === userId;
    const isServerMod =
      existing.channel?.server?.members[0]?.role === 'OWNER' ||
      existing.channel?.server?.members[0]?.role === 'ADMIN' ||
      existing.channel?.server?.members[0]?.role === 'MODERATOR';

    if (!isAuthor && !isServerMod) {
      throw new Error('Permission denied to delete message');
    }

    await prisma.message.delete({ where: { id: messageId } });
    return { id: messageId, channelId: existing.channelId, conversationId: existing.conversationId };
  }

  async toggleReaction(messageId: string, userId: string, emoji: string) {
    const existing = await prisma.messageReaction.findUnique({
      where: {
        messageId_userId_emoji: {
          messageId,
          userId,
          emoji,
        },
      },
    });

    if (existing) {
      await prisma.messageReaction.delete({
        where: { id: existing.id },
      });
      return { action: 'removed', emoji, messageId };
    } else {
      const reaction = await prisma.messageReaction.create({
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
      const rewardResult = await rewardService.processEngagement({
        userId,
        activityType: 'REACTION',
        referenceId: reaction.id,
      });

      return { action: 'added', reaction, rewardResult };
    }
  }

  async togglePin(messageId: string, userId: string) {
    const message = await prisma.message.findUnique({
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

    if (!message) throw new Error('Message not found');

    const updated = await prisma.message.update({
      where: { id: messageId },
      data: { isPinned: !message.isPinned },
    });

    return updated;
  }
}

export const messagesService = new MessagesService();
