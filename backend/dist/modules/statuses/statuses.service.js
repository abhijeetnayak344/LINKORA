"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.statusesService = exports.StatusesService = void 0;
const prisma_1 = require("../../utils/prisma");
const rewards_service_1 = require("../rewards/rewards.service");
class StatusesService {
    async createStatus(userId, data) {
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
        const status = await prisma_1.prisma.status.create({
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
        await rewards_service_1.rewardService.processEngagement({
            userId,
            activityType: 'COMMUNITY',
            referenceId: status.id,
        });
        return status;
    }
    async getFeedStatuses(userId) {
        const now = new Date();
        // Get friends
        const friendships = await prisma_1.prisma.friendship.findMany({
            where: {
                status: 'ACCEPTED',
                OR: [{ senderId: userId }, { receiverId: userId }],
            },
        });
        const friendIds = friendships.map((f) => (f.senderId === userId ? f.receiverId : f.senderId));
        // Include user's own statuses as well
        const eligibleUserIds = [userId, ...friendIds];
        const activeStatuses = await prisma_1.prisma.status.findMany({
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
        const grouped = new Map();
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
                grouped.get(st.userId).allViewed = false;
            }
            grouped.get(st.userId).statuses.push({
                ...st,
                hasViewed,
            });
        }
        return Array.from(grouped.values());
    }
    async markStatusViewed(statusId, viewerId) {
        const existing = await prisma_1.prisma.statusView.findUnique({
            where: {
                statusId_viewerId: { statusId, viewerId },
            },
        });
        if (existing)
            return existing;
        const view = await prisma_1.prisma.statusView.create({
            data: { statusId, viewerId },
        });
        return view;
    }
    async reactToStatus(statusId, userId, emoji) {
        const reaction = await prisma_1.prisma.statusReaction.upsert({
            where: {
                statusId_userId: { statusId, userId },
            },
            update: { emoji },
            create: { statusId, userId, emoji },
        });
        await rewards_service_1.rewardService.processEngagement({
            userId,
            activityType: 'REACTION',
            referenceId: reaction.id,
        });
        return reaction;
    }
}
exports.StatusesService = StatusesService;
exports.statusesService = new StatusesService();
