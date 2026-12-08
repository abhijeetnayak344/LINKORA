"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationsController = exports.NotificationsController = void 0;
const notifications_service_1 = require("./notifications.service");
const response_1 = require("../../utils/response");
class NotificationsController {
    async getNotifications(req, res) {
        try {
            const list = await notifications_service_1.notificationsService.getNotifications(req.user.userId);
            return (0, response_1.sendSuccess)(res, list);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async markAsRead(req, res) {
        try {
            const id = req.params.id;
            const updated = await notifications_service_1.notificationsService.markAsRead(id, req.user.userId);
            return (0, response_1.sendSuccess)(res, updated);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async markAllAsRead(req, res) {
        try {
            await notifications_service_1.notificationsService.markAllAsRead(req.user.userId);
            return (0, response_1.sendSuccess)(res, null, 'All marked as read');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
}
exports.NotificationsController = NotificationsController;
exports.notificationsController = new NotificationsController();
