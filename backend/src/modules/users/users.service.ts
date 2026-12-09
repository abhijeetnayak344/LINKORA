import { prisma } from '../../utils/prisma';

export class UsersService {
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        rewardBalance: true,
        userAchievements: {
          include: { achievement: true },
        },
      },
    });

    if (!user) throw new Error('User not found');

    const { passwordHash: _, ...safeUser } = user;
    return safeUser;
  }

  async updateProfile(
    userId: string,
    data: {
      displayName?: string;
      avatarUrl?: string;
      bannerUrl?: string;
      bio?: string;
      customStatus?: string;
      presence?: string;
      theme?: string;
      micMuted?: boolean;
      soundMuted?: boolean;
    }
  ) {
    const updated = await prisma.userProfile.update({
      where: { userId },
      data,
    });
    return updated;
  }

  async searchUsers(query: string, currentUserId: string) {
    if (!query || query.trim().length === 0) return [];

    const users = await prisma.user.findMany({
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

  async getDirectory(currentUserId: string, query?: string) {
    const q = query?.trim() || '';
    const users = await prisma.user.findMany({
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

export const usersService = new UsersService();
