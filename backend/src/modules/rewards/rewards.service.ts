import { prisma } from '../../utils/prisma';
import crypto from 'crypto';
import { DEFAULT_REWARD_CATALOG } from './rewardCatalog';

export interface RewardEvaluationInput {
  userId: string;
  activityType: 'MESSAGE' | 'REACTION' | 'STREAK' | 'CHALLENGE' | 'COMMUNITY' | 'COUPLE';
  content?: string;
  referenceId?: string;
  ipAddress?: string;
}

export interface RewardEvaluationResult {
  awarded: boolean;
  points: number;
  reason: string;
  currentBalance?: number;
  newLevel?: number;
  unlockedAchievement?: string;
}

export class RewardService {
  // In-memory anti-spam velocity cache: userId -> Array of timestamps
  private messageVelocities = new Map<string, number[]>();
  // Recent message hashes: userId -> Set of recent content hashes
  private recentHashes = new Map<string, { hash: string; timestamp: number }[]>();

  /**
   * Evaluates activity, checks anti-abuse rules, and commits ACID ledger transaction if valid.
   */
  async processEngagement(input: RewardEvaluationInput): Promise<RewardEvaluationResult> {
    const { userId, activityType, content, referenceId, ipAddress } = input;

    // 1. Fetch active reward rule (auto-seed defaults on empty fresh database)
    let rule = await prisma.rewardRule.findUnique({
      where: { activityType },
    });

    if (!rule && (await prisma.rewardRule.count()) === 0) {
      const defaults = [
        { activityType: 'MESSAGE', name: 'Active Messaging', description: 'Earn points for contributing genuine conversation messages', pointsAmount: 2, dailyCap: 50, cooldownSeconds: 15 },
        { activityType: 'REACTION', name: 'Community Reactions', description: 'React to messages and statuses with emojis', pointsAmount: 1, dailyCap: 20, cooldownSeconds: 5 },
        { activityType: 'STREAK', name: 'Daily Engagement Streak', description: 'Log in and interact daily to keep your multiplier alive', pointsAmount: 25, dailyCap: 25, cooldownSeconds: 86400 },
        { activityType: 'CHALLENGE', name: 'Challenge Completion', description: 'Complete daily and weekly platform quests', pointsAmount: 50, dailyCap: 250, cooldownSeconds: 0 },
        { activityType: 'COMMUNITY', name: 'Community Pioneer', description: 'Create popular channels, invite friends, or host voice rooms', pointsAmount: 30, dailyCap: 120, cooldownSeconds: 60 },
        { activityType: 'COUPLE', name: 'Couple Synergy Bonus', description: 'Earn together with your linked partner on daily milestones', pointsAmount: 35, dailyCap: 150, cooldownSeconds: 30 },
      ];
      for (const r of defaults) {
        await prisma.rewardRule.upsert({ where: { activityType: r.activityType }, update: {}, create: r }).catch(() => {});
      }
      rule = await prisma.rewardRule.findUnique({ where: { activityType } });
    }

    if (!rule || !rule.isActive) {
      return { awarded: false, points: 0, reason: 'Activity reward rule inactive or unavailable' };
    }

    // 2. Anti-Abuse Checks for Messages
    if (activityType === 'MESSAGE' && content) {
      const trimmed = content.trim();

      // Rule: Minimum length check (messages must have substance)
      if (trimmed.length < 3) {
        return { awarded: false, points: 0, reason: 'Message too short to qualify for reward' };
      }

      // Rule: Spam velocity check (maximum 6 rewarded messages per 60 seconds)
      const now = Date.now();
      const userTimestamps = this.messageVelocities.get(userId) || [];
      const windowTimestamps = userTimestamps.filter((t) => now - t < 60000);

      if (windowTimestamps.length >= 6) {
        return { awarded: false, points: 0, reason: 'Rate limit: Sending messages too rapidly' };
      }

      // Rule: Duplicate / Repeated message detection
      const hash = crypto.createHash('md5').update(trimmed.toLowerCase()).digest('hex');
      const userHashes = this.recentHashes.get(userId) || [];
      const recentWindowHashes = userHashes.filter((h) => now - h.timestamp < 300000); // 5 min memory

      if (recentWindowHashes.some((h) => h.hash === hash)) {
        return { awarded: false, points: 0, reason: 'Duplicate message detected. Duplicate spam is not rewarded.' };
      }

      // Record in memory caches
      windowTimestamps.push(now);
      this.messageVelocities.set(userId, windowTimestamps);

      recentWindowHashes.push({ hash, timestamp: now });
      this.recentHashes.set(userId, recentWindowHashes);
    }

    // 3. Daily Cap Verification
    const todayStr = new Date().toISOString().split('T')[0];
    const todayStart = new Date(todayStr);

    const dailyTransactions = await prisma.rewardTransaction.findMany({
      where: {
        userId,
        type: { in: ['EARN', 'BONUS', 'COUPLE_BONUS'] },
        createdAt: { gte: todayStart },
      },
    });

    // Sum points earned today for this activity type
    const todayPointsForActivity = dailyTransactions
      .filter((tx) => tx.description.includes(activityType))
      .reduce((sum, tx) => sum + tx.amount, 0);

    if (todayPointsForActivity >= rule.dailyCap) {
      return {
        awarded: false,
        points: 0,
        reason: `Daily earning limit of ${rule.dailyCap} points reached for ${activityType}.`,
      };
    }

    // Adjust points if near cap
    const pointsToAward = Math.min(rule.pointsAmount, rule.dailyCap - todayPointsForActivity);
    if (pointsToAward <= 0) {
      return { awarded: false, points: 0, reason: 'Daily cap reached' };
    }

    // 4. Unique Idempotency Key
    const idempotencyKey = `reward-${userId}-${activityType}-${referenceId || Date.now()}-${todayStr}`;

    // 5. ACID Transaction to commit points and balance update
    try {
      const result = await prisma.$transaction(async (tx) => {
        // Fetch or create user balance
        let balance = await tx.userRewardBalance.findUnique({
          where: { userId },
        });

        if (!balance) {
          balance = await tx.userRewardBalance.create({
            data: {
              userId,
              currentBalance: 0,
              totalEarned: 0,
              level: 1,
              xp: 0,
              currentStreak: 1,
              highestStreak: 1,
              lastActiveDate: todayStr,
            },
          });
        }

        const newBalance = balance.currentBalance + pointsToAward;
        const newTotalEarned = balance.totalEarned + pointsToAward;
        const newXp = balance.xp + pointsToAward;
        // Level calculation: 1 + floor(sqrt(xp / 100))
        const newLevel = Math.max(1, Math.floor(1 + Math.sqrt(newXp / 100)));

        // Create transaction entry
        await tx.rewardTransaction.create({
          data: {
            userId,
            amount: pointsToAward,
            balanceAfter: newBalance,
            type: activityType === 'COUPLE' ? 'COUPLE_BONUS' : 'EARN',
            referenceId: referenceId || null,
            idempotencyKey,
            description: `Earned ${pointsToAward} pts from ${activityType}`,
          },
        });

        // Update balance
        await tx.userRewardBalance.update({
          where: { userId },
          data: {
            currentBalance: newBalance,
            totalEarned: newTotalEarned,
            xp: newXp,
            level: newLevel,
            lastActiveDate: todayStr,
          },
        });

        // Record engagement event
        await tx.engagementEvent.create({
          data: {
            userId,
            activityType,
            pointsAwarded: pointsToAward,
            metadata: JSON.stringify({ referenceId, pointsToAward }),
            ipAddress: ipAddress || null,
          },
        });

        return { newBalance, newLevel, previousLevel: balance.level };
      });

      // 6. Check Challenges Progress
      await this.updateChallengeProgress(userId, activityType);

      // 7. Check if user unlocked an achievement
      const achievementResult = await this.checkAchievements(userId);

      return {
        awarded: true,
        points: pointsToAward,
        reason: `Earned ${pointsToAward} LINKORA points!`,
        currentBalance: result.newBalance,
        newLevel: result.newLevel > result.previousLevel ? result.newLevel : undefined,
        unlockedAchievement: achievementResult || undefined,
      };
    } catch (err: any) {
      // If duplicate key error (idempotent duplicate request)
      if (err.code === 'P2002') {
        return { awarded: false, points: 0, reason: 'Activity already rewarded (Idempotent)' };
      }
      throw err;
    }
  }

  /**
   * Daily Streak Check-in Engine
   */
  async processDailyStreak(userId: string): Promise<{ streak: number; awarded: boolean; points: number }> {
    const today = new Date().toISOString().split('T')[0];
    const balance = await prisma.userRewardBalance.findUnique({ where: { userId } });

    if (!balance) return { streak: 0, awarded: false, points: 0 };

    if (balance.lastActiveDate === today) {
      return { streak: balance.currentStreak, awarded: false, points: 0 };
    }

    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    let newStreak = 1;
    if (balance.lastActiveDate === yesterday) {
      newStreak = balance.currentStreak + 1;
    }

    const highestStreak = Math.max(newStreak, balance.highestStreak);
    const streakPoints = 25 + Math.min(newStreak * 5, 50); // Streak bonus scaling

    await prisma.$transaction(async (tx) => {
      await tx.userRewardBalance.update({
        where: { userId },
        data: {
          currentBalance: { increment: streakPoints },
          totalEarned: { increment: streakPoints },
          xp: { increment: streakPoints },
          currentStreak: newStreak,
          highestStreak,
          lastActiveDate: today,
        },
      });

      await tx.rewardTransaction.create({
        data: {
          userId,
          amount: streakPoints,
          balanceAfter: balance.currentBalance + streakPoints,
          type: 'BONUS',
          idempotencyKey: `streak-${userId}-${today}`,
          description: `Daily engagement streak day ${newStreak} bonus`,
        },
      });

      await tx.dailyStreak.upsert({
        where: { userId_date: { userId, date: today } },
        update: { streakCount: newStreak, pointsAwarded: streakPoints },
        create: { userId, date: today, streakCount: newStreak, pointsAwarded: streakPoints },
      });
    });

    return { streak: newStreak, awarded: true, points: streakPoints };
  }

  /**
   * Update active challenges progress
   */
  private async updateChallengeProgress(userId: string, activityType: string) {
    try {
      const now = new Date();
      const activeChallenges = await prisma.challenge.findMany({
        where: {
          activityType,
          isActive: true,
          endDate: { gte: now },
        },
      });

      for (const challenge of activeChallenges) {
        const participant = await prisma.challengeParticipant.findUnique({
          where: {
            challengeId_userId: {
              challengeId: challenge.id,
              userId,
            },
          },
        });

        const currentCount = (participant?.currentCount || 0) + 1;
        const isCompleted = currentCount >= challenge.targetCount;

        await prisma.challengeParticipant.upsert({
          where: {
            challengeId_userId: {
              challengeId: challenge.id,
              userId,
            },
          },
          update: {
            currentCount,
            isCompleted,
            completedAt: isCompleted && !participant?.isCompleted ? now : participant?.completedAt,
          },
          create: {
            challengeId: challenge.id,
            userId,
            currentCount: 1,
            isCompleted: 1 >= challenge.targetCount,
            completedAt: 1 >= challenge.targetCount ? now : null,
          },
        });

        // If just completed, award challenge points
        if (isCompleted && (!participant || !participant.isCompleted)) {
          await this.awardChallengeBonus(userId, challenge);
        }
      }
    } catch (err) {
      console.error('Error updating challenge progress:', err);
    }
  }

  private async awardChallengeBonus(userId: string, challenge: any) {
    const idempotencyKey = `challenge-${challenge.id}-${userId}`;
    await prisma.$transaction(async (tx) => {
      const balance = await tx.userRewardBalance.findUnique({ where: { userId } });
      if (!balance) return;

      const newBalance = balance.currentBalance + challenge.rewardPoints;

      await tx.rewardTransaction.create({
        data: {
          userId,
          amount: challenge.rewardPoints,
          balanceAfter: newBalance,
          type: 'CHALLENGE',
          idempotencyKey,
          description: `Completed challenge: ${challenge.title}`,
        },
      });

      await tx.userRewardBalance.update({
        where: { userId },
        data: {
          currentBalance: newBalance,
          totalEarned: balance.totalEarned + challenge.rewardPoints,
          xp: balance.xp + challenge.rewardPoints,
        },
      });
    }).catch(() => {});
  }

  /**
   * Check and unlock achievements
   */
  private async checkAchievements(userId: string): Promise<string | null> {
    const messageCount = await prisma.message.count({ where: { senderId: userId } });
    const reactionCount = await prisma.messageReaction.count({ where: { userId } });

    const checks = [
      { code: 'FIRST_MESSAGE', condition: messageCount >= 1 },
      { code: 'REACTION_EXPERT', condition: reactionCount >= 25 },
    ];

    for (const check of checks) {
      if (check.condition) {
        const ach = await prisma.achievement.findUnique({ where: { code: check.code } });
        if (ach) {
          const unlocked = await prisma.userAchievement.findUnique({
            where: { userId_achievementId: { userId, achievementId: ach.id } },
          });

          if (!unlocked) {
            await prisma.userAchievement.create({
              data: { userId, achievementId: ach.id },
            });
            return ach.name;
          }
        }
      }
    }
    return null;
  }

  /**
   * Get user reward dashboard data
   */
  async getDashboard(userId: string) {
    const balance = await prisma.userRewardBalance.findUnique({
      where: { userId },
    });

    const recentTransactions = await prisma.rewardTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 15,
    });

    const achievements = await prisma.achievement.findMany({
      include: {
        users: {
          where: { userId },
        },
      },
    });

    const formattedAchievements = achievements.map((ach) => ({
      ...ach,
      isUnlocked: ach.users.length > 0,
      unlockedAt: ach.users[0]?.unlockedAt || null,
    }));

    const activeChallenges = await prisma.challenge.findMany({
      where: { isActive: true, endDate: { gte: new Date() } },
      include: {
        participants: {
          where: { userId },
        },
      },
    });

    const formattedChallenges = activeChallenges.map((ch) => ({
      ...ch,
      userProgress: ch.participants[0]?.currentCount || 0,
      isCompleted: ch.participants[0]?.isCompleted || false,
    }));

    // Couple progress if linked
    const coupleLink = await prisma.coupleLink.findFirst({
      where: {
        status: 'ACTIVE',
        OR: [{ user1Id: userId }, { user2Id: userId }],
      },
      include: {
        user1: { include: { profile: true } },
        user2: { include: { profile: true } },
        sharedRewards: true,
      },
    });

    // Leaderboard position
    const leaderboards = await prisma.userRewardBalance.findMany({
      orderBy: { totalEarned: 'desc' },
      take: 10,
      include: {
        user: {
          include: { profile: true },
        },
      },
    });

    const userRankIndex = leaderboards.findIndex((l) => l.userId === userId);

    return {
      balance: balance || { currentBalance: 0, totalEarned: 0, totalSpent: 0, level: 1, xp: 0, currentStreak: 0 },
      recentTransactions,
      achievements: formattedAchievements,
      challenges: formattedChallenges,
      couple: coupleLink,
      leaderboard: leaderboards.map((l, index) => ({
        rank: index + 1,
        userId: l.userId,
        username: l.user.username,
        displayName: l.user.profile?.displayName || l.user.username,
        avatarUrl: l.user.profile?.avatarUrl,
        points: l.totalEarned,
        level: l.level,
      })),
      userRank: userRankIndex !== -1 ? userRankIndex + 1 : 'Top 100',
    };
  }

  /**
   * Ensure the reward store catalog has default items and return items + user's redemptions
   */
  async getStoreCatalog(userId: string) {
    const existingCount = await prisma.rewardItem.count();
    if (existingCount === 0) {
      for (const item of DEFAULT_REWARD_CATALOG) {
        await prisma.rewardItem.create({ data: item }).catch(() => {});
      }
    }

    const [items, redemptions, balance] = await Promise.all([
      prisma.rewardItem.findMany({
        where: { isActive: true },
        orderBy: [{ category: 'asc' }, { pointsCost: 'asc' }],
      }),
      prisma.rewardRedemption.findMany({
        where: { userId },
        include: { item: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.userRewardBalance.findUnique({ where: { userId } }),
    ]);

    return {
      items,
      redemptions,
      balance: balance || { currentBalance: 0, totalEarned: 0, totalSpent: 0, level: 1, xp: 0, currentStreak: 0 },
    };
  }

  /**
   * Redeem a reward catalog item atomically using earned LINKORA points
   */
  async redeemRewardItem(userId: string, itemId: string, shippingNote?: string) {
    if (!itemId) {
      throw new Error('Reward item ID is required');
    }

    return prisma.$transaction(async (tx) => {
      const item = await tx.rewardItem.findUnique({ where: { id: itemId } });
      if (!item || !item.isActive) {
        throw new Error('This reward item is currently unavailable');
      }
      if (item.stock <= 0) {
        throw new Error('Sorry, this reward is out of stock');
      }

      const balance = await tx.userRewardBalance.findUnique({ where: { userId } });
      if (!balance || balance.currentBalance < item.pointsCost) {
        const needed = item.pointsCost - (balance?.currentBalance || 0);
        throw new Error(`Insufficient points. You need ${needed} more PTS to redeem "${item.title}".`);
      }

      const newBalance = balance.currentBalance - item.pointsCost;
      const newTotalSpent = balance.totalSpent + item.pointsCost;
      const prefix = item.category === 'GIRLS' ? 'GRL' : item.category === 'MENS' ? 'MEN' : 'LNK';
      const redemptionCode = `LINKORA-${prefix}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      await tx.rewardItem.update({
        where: { id: item.id },
        data: { stock: { decrement: 1 } },
      });

      await tx.userRewardBalance.update({
        where: { userId },
        data: {
          currentBalance: newBalance,
          totalSpent: newTotalSpent,
        },
      });

      await tx.rewardTransaction.create({
        data: {
          userId,
          amount: -item.pointsCost,
          balanceAfter: newBalance,
          type: 'SPEND',
          referenceId: item.id,
          idempotencyKey: `redeem-${userId}-${item.id}-${crypto.randomUUID()}`,
          description: `Redeemed: ${item.title}`,
        },
      });

      const redemption = await tx.rewardRedemption.create({
        data: {
          userId,
          itemId: item.id,
          pointsSpent: item.pointsCost,
          redemptionCode,
          status: 'CONFIRMED',
          shippingNote: shippingNote?.trim() || null,
        },
        include: { item: true },
      });

      return {
        redemption,
        currentBalance: newBalance,
        totalSpent: newTotalSpent,
        pointsSpent: item.pointsCost,
        itemTitle: item.title,
      };
    });
  }
}

export const rewardService = new RewardService();
