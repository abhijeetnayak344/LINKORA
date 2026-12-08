"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.friendsService = exports.FriendsService = void 0;
const prisma_1 = require("../../utils/prisma");
const rewards_service_1 = require("../rewards/rewards.service");
class FriendsService {
    async getFriends(userId) {
        const friendships = await prisma_1.prisma.friendship.findMany({
            where: {
                OR: [{ senderId: userId }, { receiverId: userId }],
            },
            include: {
                sender: { include: { profile: true, rewardBalance: true } },
                receiver: { include: { profile: true, rewardBalance: true } },
            },
        });
        return friendships.map((f) => {
            const isSender = f.senderId === userId;
            const friendUser = isSender ? f.receiver : f.sender;
            return {
                friendshipId: f.id,
                status: f.status, // PENDING, ACCEPTED, DECLINED, BLOCKED
                isSender,
                friend: {
                    id: friendUser.id,
                    username: friendUser.username,
                    displayName: friendUser.profile?.displayName || friendUser.username,
                    avatarUrl: friendUser.profile?.avatarUrl,
                    customStatus: friendUser.profile?.customStatus,
                    presence: friendUser.profile?.presence || 'OFFLINE',
                    level: friendUser.rewardBalance?.level || 1,
                    points: friendUser.rewardBalance?.totalEarned || 0,
                },
                createdAt: f.createdAt,
            };
        });
    }
    async sendFriendRequest(senderId, receiverUsername) {
        const receiver = await prisma_1.prisma.user.findUnique({
            where: { username: receiverUsername.toLowerCase() },
            include: { profile: true },
        });
        if (!receiver) {
            throw new Error(`User "${receiverUsername}" not found`);
        }
        if (receiver.id === senderId) {
            throw new Error('You cannot send a friend request to yourself');
        }
        const existing = await prisma_1.prisma.friendship.findFirst({
            where: {
                OR: [
                    { senderId, receiverId: receiver.id },
                    { senderId: receiver.id, receiverId: senderId },
                ],
            },
        });
        if (existing) {
            if (existing.status === 'ACCEPTED') {
                throw new Error('You are already friends with this user');
            }
            if (existing.status === 'PENDING') {
                throw new Error('A friend request is already pending between you two');
            }
            // Re-open
            const updated = await prisma_1.prisma.friendship.update({
                where: { id: existing.id },
                data: { senderId, receiverId: receiver.id, status: 'PENDING' },
            });
            return updated;
        }
        const friendship = await prisma_1.prisma.friendship.create({
            data: {
                senderId,
                receiverId: receiver.id,
                status: 'PENDING',
            },
        });
        // Create notification
        await prisma_1.prisma.notification.create({
            data: {
                userId: receiver.id,
                type: 'FRIEND_REQUEST',
                title: 'New Friend Request 🤝',
                body: `You received a friend request from @${receiverUsername}`,
                data: JSON.stringify({ senderId }),
            },
        });
        return friendship;
    }
    async respondFriendRequest(userId, friendshipId, accept) {
        const friendship = await prisma_1.prisma.friendship.findUnique({
            where: { id: friendshipId },
        });
        if (!friendship || friendship.receiverId !== userId) {
            throw new Error('Friend request not found or unauthorized');
        }
        if (!accept) {
            await prisma_1.prisma.friendship.update({
                where: { id: friendshipId },
                data: { status: 'DECLINED' },
            });
            return { status: 'DECLINED' };
        }
        const updated = await prisma_1.prisma.friendship.update({
            where: { id: friendshipId },
            data: { status: 'ACCEPTED' },
        });
        // Reward both users for building friendship
        await rewards_service_1.rewardService.processEngagement({
            userId: friendship.senderId,
            activityType: 'COMMUNITY',
            referenceId: friendship.id,
        });
        await rewards_service_1.rewardService.processEngagement({
            userId: friendship.receiverId,
            activityType: 'COMMUNITY',
            referenceId: friendship.id,
        });
        return updated;
    }
    async removeFriend(userId, friendshipId) {
        const friendship = await prisma_1.prisma.friendship.findUnique({
            where: { id: friendshipId },
        });
        if (!friendship || (friendship.senderId !== userId && friendship.receiverId !== userId)) {
            throw new Error('Friendship not found or unauthorized');
        }
        await prisma_1.prisma.friendship.delete({ where: { id: friendshipId } });
        return true;
    }
    async blockUser(userId, targetUserId) {
        if (userId === targetUserId) {
            throw new Error('Cannot block yourself');
        }
        const existing = await prisma_1.prisma.friendship.findFirst({
            where: {
                OR: [
                    { senderId: userId, receiverId: targetUserId },
                    { senderId: targetUserId, receiverId: userId },
                ],
            },
        });
        if (existing) {
            return prisma_1.prisma.friendship.update({
                where: { id: existing.id },
                data: { senderId: userId, receiverId: targetUserId, status: 'BLOCKED' },
            });
        }
        return prisma_1.prisma.friendship.create({
            data: {
                senderId: userId,
                receiverId: targetUserId,
                status: 'BLOCKED',
            },
        });
    }
}
exports.FriendsService = FriendsService;
exports.friendsService = new FriendsService();
