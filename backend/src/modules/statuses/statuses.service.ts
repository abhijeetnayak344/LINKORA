import { prisma } from '../../utils/prisma';
import { rewardService } from '../rewards/rewards.service';

export class StatusesService {
  async createStatus(
    userId: string,
    data: {
      mediaUrl?: string;
      mediaType?: 'TEXT' | 'IMAGE' | 'VIDEO';
      caption?: string;
      textBackground?: string;
    }
  ) {
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    const status = await prisma.status.create({
      data: {
        userId,
        mediaUrl: data.mediaUrl || null,
        mediaType: data.mediaType || 'TEXT',
        caption: data.caption || null,
        textBackground: data.textBackground || 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
        expiresAt,
      },
      include: {
        user: { include: { profile: true } },
        views: true,
        reactions: true,
      },
    });

    // Reward for active status post
    await rewardService.processEngagement({
      userId,
      activityType: 'COMMUNITY',
      referenceId: status.id,
    });

    return status;
  }

  async getFeedStatuses(userId: string) {
    const now = new Date();

    // Get friends
    const friendships = await prisma.friendship.findMany({
      where: {
        status: 'ACCEPTED',
        OR: [{ senderId: userId }, { receiverId: userId }],
      },
    });

    const friendIds = friendships.map((f) => (f.senderId === userId ? f.receiverId : f.senderId));
    // Include user's own statuses as well
    const eligibleUserIds = [userId, ...friendIds];

    const activeStatuses = await prisma.status.findMany({
      where: {
        userId: { in: eligibleUserIds },
        expiresAt: { gt: now },
      },
      orderBy: { createdAt: 'desc' },
      include: {
        user: { include: { profile: true } },
        views: {
          include: {
            viewer: { select: { id: true, username: true } },
          },
        },
        reactions: {
          include: {
            user: { select: { id: true, username: true } },
          },
        },
      },
    });

    // Group by user
    const grouped = new Map<string, any>();
    for (const st of activeStatuses) {
      if (!grouped.has(st.userId)) {
        grouped.set(st.userId, {
          user: st.user,
          isSelf: st.userId === userId,
          allViewed: true,
          statuses: [],
        });
      }

      const hasViewed = st.views.some((v) => v.viewerId === userId);
      if (!hasViewed && st.userId !== userId) {
        grouped.get(st.userId)!.allViewed = false;
      }

      grouped.get(st.userId)!.statuses.push({
        ...st,
        hasViewed,
      });
    }

    return Array.from(grouped.values());
  }

  async markStatusViewed(statusId: string, viewerId: string) {
    const existing = await prisma.statusView.findUnique({
      where: {
        statusId_viewerId: { statusId, viewerId },
      },
    });

    if (existing) return existing;

    const view = await prisma.statusView.create({
      data: { statusId, viewerId },
    });

    return view;
  }

  async reactToStatus(statusId: string, userId: string, emoji: string) {
    const reaction = await prisma.statusReaction.upsert({
      where: {
        statusId_userId: { statusId, userId },
      },
      update: { emoji },
      create: { statusId, userId, emoji },
    });

    await rewardService.processEngagement({
      userId,
      activityType: 'REACTION',
      referenceId: reaction.id,
    });

    return reaction;
  }
}

export const statusesService = new StatusesService();
