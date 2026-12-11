import { prisma } from '../../utils/prisma';

export class ConversationsService {
  private formatConversation(conv: any, userId: string, unreadCount: number = 0) {
    const otherMembers = conv.members.filter((mem: any) => mem.userId !== userId);
    const displayName =
      conv.type === 'DIRECT'
        ? otherMembers[0]?.user.profile?.displayName || otherMembers[0]?.user.username || 'Direct Message'
        : conv.name || otherMembers.map((om: any) => om.user.username).join(', ');

    const avatarUrl =
      conv.type === 'DIRECT'
        ? otherMembers[0]?.user.profile?.avatarUrl
        : conv.iconUrl || 'https://api.dicebear.com/7.x/identicon/svg?seed=' + conv.id;

    return {
      id: conv.id,
      type: conv.type,
      displayName,
      avatarUrl,
      members: conv.members || [],
      otherMembers: otherMembers.map((om: any) => ({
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

  async getUserConversations(userId: string) {
    const memberships = await prisma.conversationMember.findMany({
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

  async getOrCreateDirectConversation(userId: string, targetUserId: string) {
    if (userId === targetUserId) {
      throw new Error('Cannot create a direct conversation with yourself');
    }

    // Find existing direct conversation between these two users
    const existing = await prisma.conversation.findFirst({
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
    const friendship = await prisma.friendship.findFirst({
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
    const newConv = await prisma.conversation.create({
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

  async createGroupConversation(userId: string, name: string, memberIds: string[]) {
    const otherIds = Array.from(new Set(memberIds.filter((id) => id !== userId)));
    if (otherIds.length > 0) {
      const acceptedFriendships = await prisma.friendship.findMany({
        where: {
          status: 'ACCEPTED',
          OR: [
            { senderId: userId, receiverId: { in: otherIds } },
            { receiverId: userId, senderId: { in: otherIds } },
          ],
        },
      });
      const allowedSet = new Set(
        acceptedFriendships.map((f) => (f.senderId === userId ? f.receiverId : f.senderId))
      );
      if (otherIds.some((id) => !allowedSet.has(id))) {
        throw new Error('Security restriction: Group chats can only include your accepted contacts.');
      }
    }

    const allMembers = Array.from(new Set([userId, ...memberIds]));

    const conv = await prisma.conversation.create({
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

  async getFormattedConversationForUser(conversationId: string, userId: string) {
    const conv = await prisma.conversation.findUnique({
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
    if (!conv) return null;
    const myMembership = conv.members.find((m) => m.userId === userId);
    return this.formatConversation(conv, userId, myMembership?.unreadCount || 0);
  }

  async markConversationRead(conversationId: string, userId: string) {
    const membership = await prisma.conversationMember.findUnique({
      where: {
        conversationId_userId: { conversationId, userId },
      },
    });

    if (!membership) {
      throw new Error('Not a member of this conversation');
    }

    await prisma.conversationMember.update({
      where: { id: membership.id },
      data: { unreadCount: 0 },
    });

    const convMessages = await prisma.message.findMany({
      where: { conversationId, senderId: { not: userId } },
      select: { id: true },
    });

    const msgIds = convMessages.map((m) => m.id);
    if (msgIds.length > 0) {
      await prisma.messageReceipt.updateMany({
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

    const members = await prisma.conversationMember.findMany({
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

export const conversationsService = new ConversationsService();
