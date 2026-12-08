"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationsService = exports.NotificationsService = void 0;
const prisma_1 = require("../../utils/prisma");
class NotificationsService {
    async getNotifications(userId) {
        const list = await prisma_1.prisma.notification.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 50,
        });
        return list;
    }
    async markAsRead(notificationId, userId) {
        const notification = await prisma_1.prisma.notification.findUnique({
            where: { id: notificationId },
        });
        if (!notification || notification.userId !== userId) {
            throw new Error('Notification not found');
        }
        const updated = await prisma_1.prisma.notification.update({
            where: { id: notificationId },
            data: { isRead: true },
        });
        return updated;
    }
    async markAllAsRead(userId) {
        await prisma_1.prisma.notification.updateMany({
            where: { userId, isRead: false },
            data: { isRead: true },
        });
        return true;
    }
}
exports.NotificationsService = NotificationsService;
exports.notificationsService = new NotificationsService();
