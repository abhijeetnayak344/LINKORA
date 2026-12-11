"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usersService = exports.UsersService = void 0;
const prisma_1 = require("../../utils/prisma");
class UsersService {
    async getProfile(userId) {
        const user = await prisma_1.prisma.user.findUnique({
            where: { id: userId },
            include: {
                profile: true,
                rewardBalance: true,
                userAchievements: {
                    include: { achievement: true },
                },
            },
        });
        if (!user)
            throw new Error('User not found');
        const { passwordHash: _, ...safeUser } = user;
        return safeUser;
    }
    async updateProfile(userId, data) {
        const updated = await prisma_1.prisma.userProfile.update({
            where: { userId },
            data,
        });
        return updated;
    }
    async searchUsers(query, currentUserId) {
        const clean = query?.trim().replace(/^@+/, '').toLowerCase();
        if (!clean)
            return [];
        // Exact username lookup only so strangers cannot browse or scrape all accounts
        const users = await prisma_1.prisma.user.findMany({
            where: {
                AND: [
                    { id: { not: currentUserId } },
                    { isSuspended: false },
                    { username: clean },
                ],
            },
            take: 5,
            include: {
                profile: true,
                rewardBalance: true,
            },
        });
        return users.map(({ passwordHash: _, ...u }) => u);
    }
    async getDirectory(currentUserId, query) {
        const q = query?.trim().toLowerCase() || '';
        // Security: Only return accepted contacts/friends (never expose strangers!)
        const friendships = await prisma_1.prisma.friendship.findMany({
            where: {
                status: 'ACCEPTED',
                OR: [{ senderId: currentUserId }, { receiverId: currentUserId }],
            },
            include: {
                sender: { include: { profile: true, rewardBalance: true } },
                receiver: { include: { profile: true, rewardBalance: true } },
            },
        });
        const contacts = friendships
            .map((f) => (f.senderId === currentUserId ? f.receiver : f.sender))
            .filter((u) => !u.isSuspended)
            .filter((u) => {
            if (!q)
                return true;
            return (u.username.toLowerCase().includes(q) ||
                (u.profile?.displayName || '').toLowerCase().includes(q));
        });
        return contacts.map(({ passwordHash: _, ...u }) => u);
    }
}
exports.UsersService = UsersService;
exports.usersService = new UsersService();
