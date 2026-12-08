import { prisma } from '../../utils/prisma';

export class AdminService {
  async getAnalytics() {
    const totalUsers = await prisma.user.count();
    const totalServers = await prisma.server.count();
    const totalMessages = await prisma.message.count();
    const totalStatuses = await prisma.status.count();
    const totalPointsLedger = await prisma.rewardTransaction.aggregate({
      _sum: { amount: true },
      where: { type: { in: ['EARN', 'BONUS', 'COUPLE_BONUS'] } },
    });
    const pendingReports = await prisma.report.count({ where: { status: 'PENDING' } });

    return {
      totalUsers,
      totalServers,
      totalMessages,
      totalStatuses,
      totalPointsAwarded: totalPointsLedger._sum.amount || 0,
      pendingReports,
    };
  }

  async listUsers(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;
    const users = await prisma.user.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        profile: true,
        rewardBalance: true,
        _count: { select: { messages: true, ownedServers: true } },
      },
    });

    const total = await prisma.user.count();

    return {
      users: users.map(({ passwordHash: _, ...u }) => u),
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async toggleSuspendUser(userId: string, actorId: string, reason?: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('User not found');

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { isSuspended: !user.isSuspended },
    });

    // Record audit log
    await prisma.auditLog.create({
      data: {
        actorId,
        action: updated.isSuspended ? 'SUSPEND_USER' : 'UNSUSPEND_USER',
        targetType: 'USER',
        targetId: userId,
        details: JSON.stringify({ reason }),
      },
    });

    return updated;
  }

  async listReports() {
    const reports = await prisma.report.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        reporter: { select: { id: true, username: true } },
        reportedUser: { select: { id: true, username: true } },
      },
    });
    return reports;
  }

  async resolveReport(reportId: string, actorId: string, resolution: 'RESOLVED' | 'DISMISSED', notes?: string) {
    const updated = await prisma.report.update({
      where: { id: reportId },
      data: {
        status: resolution,
        resolutionNotes: notes,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId,
        action: `REPORT_${resolution}`,
        targetType: 'REPORT',
        targetId: reportId,
        details: JSON.stringify({ notes }),
      },
    });

    return updated;
  }

  async getRewardRules() {
    return prisma.rewardRule.findMany({ orderBy: { activityType: 'asc' } });
  }

  async updateRewardRule(ruleId: string, data: { pointsAmount?: number; dailyCap?: number; isActive?: boolean }, actorId: string) {
    const updated = await prisma.rewardRule.update({
      where: { id: ruleId },
      data,
    });

    await prisma.auditLog.create({
      data: {
        actorId,
        action: 'UPDATE_REWARD_RULE',
        targetType: 'REWARD_RULE',
        targetId: ruleId,
        details: JSON.stringify(data),
      },
    });

    return updated;
  }

  async getRecentLedgerTransactions(limit: number = 30) {
    return prisma.rewardTransaction.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, username: true } },
      },
    });
  }

  async getAuditLogs(limit: number = 30) {
    return prisma.auditLog.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        actor: { select: { id: true, username: true } },
      },
    });
  }
}

export const adminService = new AdminService();
