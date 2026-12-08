"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.couplesService = exports.CouplesService = void 0;
const prisma_1 = require("../../utils/prisma");
const rewards_service_1 = require("../rewards/rewards.service");
class CouplesService {
    async getCoupleProfile(userId) {
        const couple = await prisma_1.prisma.coupleLink.findFirst({
            where: {
                status: { in: ['ACTIVE', 'PENDING'] },
                OR: [{ user1Id: userId }, { user2Id: userId }],
            },
            include: {
                user1: { include: { profile: true } },
                user2: { include: { profile: true } },
                sharedRewards: true,
            },
        });
        if (!couple)
            return null;
        const partner = couple.user1Id === userId ? couple.user2 : couple.user1;
        const isSender = couple.user1Id === userId;
        return {
            id: couple.id,
            status: couple.status,
            coupleName: couple.coupleName || 'Couple Synergy',
            anniversaryDate: couple.anniversaryDate,
            combinedPoints: couple.combinedPoints,
            coupleStreak: couple.coupleStreak,
            lastInteractionDate: couple.lastInteractionDate,
            partner: {
                id: partner.id,
                username: partner.username,
                displayName: partner.profile?.displayName || partner.username,
                avatarUrl: partner.profile?.avatarUrl,
                presence: partner.profile?.presence || 'OFFLINE',
            },
            isSender,
            sharedRewards: couple.sharedRewards,
        };
    }
    async sendInvitation(userId, targetUserId, coupleName) {
        if (userId === targetUserId) {
            throw new Error('You cannot link Couple Mode with yourself');
        }
        // Check if either is already in an active or pending couple link
        const existingActive = await prisma_1.prisma.coupleLink.findFirst({
            where: {
                status: { in: ['ACTIVE', 'PENDING'] },
                OR: [
                    { user1Id: userId },
                    { user2Id: userId },
                    { user1Id: targetUserId },
                    { user2Id: targetUserId },
                ],
            },
        });
        if (existingActive) {
            throw new Error('Either you or the invited partner is already in an active or pending Couple Link.');
        }
        const couple = await prisma_1.prisma.coupleLink.create({
            data: {
                user1Id: userId,
                user2Id: targetUserId,
                status: 'PENDING',
                coupleName: coupleName || 'Synergy Duo',
            },
            include: {
                user1: { include: { profile: true } },
                user2: { include: { profile: true } },
            },
        });
        // Create notification for target user
        await prisma_1.prisma.notification.create({
            data: {
                userId: targetUserId,
                type: 'COUPLE',
                title: 'Couple Mode Invitation! 💖',
                body: `${couple.user1.profile?.displayName || couple.user1.username} invited you to activate Couple Mode!`,
                data: JSON.stringify({ coupleLinkId: couple.id }),
            },
        });
        return couple;
    }
    async respondInvitation(userId, coupleLinkId, accept) {
        const couple = await prisma_1.prisma.coupleLink.findUnique({
            where: { id: coupleLinkId },
            include: {
                user1: { include: { profile: true } },
            },
        });
        if (!couple || couple.user2Id !== userId) {
            throw new Error('Invitation not found or unauthorized');
        }
        if (!accept) {
            await prisma_1.prisma.coupleLink.update({
                where: { id: coupleLinkId },
                data: { status: 'UNLINKED' },
            });
            return { status: 'DECLINED' };
        }
        // Accept and activate
        const updated = await prisma_1.prisma.coupleLink.update({
            where: { id: coupleLinkId },
            data: {
                status: 'ACTIVE',
                anniversaryDate: new Date(),
                coupleStreak: 1,
                lastInteractionDate: new Date().toISOString().split('T')[0],
            },
        });
        // Award initial Soulmate Connection achievement and bonus points to both
        await rewards_service_1.rewardService.processEngagement({
            userId: couple.user1Id,
            activityType: 'COUPLE',
            referenceId: couple.id,
        });
        await rewards_service_1.rewardService.processEngagement({
            userId: couple.user2Id,
            activityType: 'COUPLE',
            referenceId: couple.id,
        });
        return updated;
    }
    async unlink(userId, coupleLinkId) {
        const couple = await prisma_1.prisma.coupleLink.findUnique({
            where: { id: coupleLinkId },
        });
        if (!couple || (couple.user1Id !== userId && couple.user2Id !== userId)) {
            throw new Error('Couple link not found or unauthorized');
        }
        await prisma_1.prisma.coupleLink.update({
            where: { id: coupleLinkId },
            data: { status: 'UNLINKED' },
        });
        return true;
    }
}
exports.CouplesService = CouplesService;
exports.couplesService = new CouplesService();
