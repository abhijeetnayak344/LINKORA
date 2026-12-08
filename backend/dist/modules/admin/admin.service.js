"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminService = exports.AdminService = void 0;
const prisma_1 = require("../../utils/prisma");
class AdminService {
    async getAnalytics() {
        const totalUsers = await prisma_1.prisma.user.count();
        const totalServers = await prisma_1.prisma.server.count();
        const totalMessages = await prisma_1.prisma.message.count();
        const totalStatuses = await prisma_1.prisma.status.count();
        const totalPointsLedger = await prisma_1.prisma.rewardTransaction.aggregate({
            _sum: { amount: true },
            where: { type: { in: ['EARN', 'BONUS', 'COUPLE_BONUS'] } },
        });
        const pendingReports = await prisma_1.prisma.report.count({ where: { status: 'PENDING' } });
        return {
            totalUsers,
            totalServers,
            totalMessages,
            totalStatuses,
            totalPointsAwarded: totalPointsLedger._sum.amount || 0,
            pendingReports,
        };
    }
    async listUsers(page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const users = await prisma_1.prisma.user.findMany({
            skip,
            take: limit,
            orderBy: { createdAt: 'desc' },
            include: {
                profile: true,
                rewardBalance: true,
                _count: { select: { messages: true, ownedServers: true } },
            },
        });
        const total = await prisma_1.prisma.user.count();
        return {
            users: users.map(({ passwordHash: _, ...u }) => u),
            total,
            page,
            pages: Math.ceil(total / limit),
        };
    }
    async toggleSuspendUser(userId, actorId, reason) {
        const user = await prisma_1.prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new Error('User not found');
        const updated = await prisma_1.prisma.user.update({
            where: { id: userId },
            data: { isSuspended: !user.isSuspended },
        });
        // Record audit log
        await prisma_1.prisma.auditLog.create({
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
        const reports = await prisma_1.prisma.report.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                reporter: { select: { id: true, username: true } },
                reportedUser: { select: { id: true, username: true } },
            },
        });
        return reports;
    }
    async resolveReport(reportId, actorId, resolution, notes) {
        const updated = await prisma_1.prisma.report.update({
            where: { id: reportId },
            data: {
                status: resolution,
                resolutionNotes: notes,
            },
        });
        await prisma_1.prisma.auditLog.create({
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
        return prisma_1.prisma.rewardRule.findMany({ orderBy: { activityType: 'asc' } });
    }
    async updateRewardRule(ruleId, data, actorId) {
        const updated = await prisma_1.prisma.rewardRule.update({
            where: { id: ruleId },
            data,
        });
        await prisma_1.prisma.auditLog.create({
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
    async getRecentLedgerTransactions(limit = 30) {
        return prisma_1.prisma.rewardTransaction.findMany({
            take: limit,
            orderBy: { createdAt: 'desc' },
            include: {
                user: { select: { id: true, username: true } },
            },
        });
    }
    async getAuditLogs(limit = 30) {
        return prisma_1.prisma.auditLog.findMany({
            take: limit,
            orderBy: { createdAt: 'desc' },
            include: {
                actor: { select: { id: true, username: true } },
            },
        });
    }
}
exports.AdminService = AdminService;
exports.adminService = new AdminService();
