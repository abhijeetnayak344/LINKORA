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
        if (!query || query.trim().length === 0)
            return [];
        const users = await prisma_1.prisma.user.findMany({
            where: {
                AND: [
                    { id: { not: currentUserId } },
                    {
                        OR: [
                            { username: { contains: query.toLowerCase() } },
                            { profile: { displayName: { contains: query } } },
                        ],
                    },
                ],
            },
            take: 20,
            include: {
                profile: true,
                rewardBalance: true,
            },
        });
        return users.map(({ passwordHash: _, ...u }) => u);
    }
    async getDirectory(currentUserId, query) {
        const q = query?.trim() || '';
        const users = await prisma_1.prisma.user.findMany({
            where: {
                AND: [
                    { id: { not: currentUserId } },
                    { isSuspended: false },
                    q
                        ? {
                            OR: [
                                { username: { contains: q.toLowerCase() } },
                                { profile: { displayName: { contains: q } } },
                            ],
                        }
                        : {},
                ],
            },
            take: 50,
            orderBy: { createdAt: 'desc' },
            include: {
                profile: true,
                rewardBalance: true,
            },
        });
        return users.map(({ passwordHash: _, ...u }) => u);
    }
}
exports.UsersService = UsersService;
exports.usersService = new UsersService();
