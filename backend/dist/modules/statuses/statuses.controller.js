"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.statusesController = exports.StatusesController = void 0;
const statuses_service_1 = require("./statuses.service");
const response_1 = require("../../utils/response");
class StatusesController {
    async createStatus(req, res) {
        try {
            const status = await statuses_service_1.statusesService.createStatus(req.user.userId, req.body);
            return (0, response_1.sendSuccess)(res, status, 'Status posted', 201);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async getFeedStatuses(req, res) {
        try {
            const feed = await statuses_service_1.statusesService.getFeedStatuses(req.user.userId);
            return (0, response_1.sendSuccess)(res, feed);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async markViewed(req, res) {
        try {
            const id = req.params.id;
            const view = await statuses_service_1.statusesService.markStatusViewed(id, req.user.userId);
            return (0, response_1.sendSuccess)(res, view);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async reactToStatus(req, res) {
        try {
            const id = req.params.id;
            const { emoji } = req.body;
            const reaction = await statuses_service_1.statusesService.reactToStatus(id, req.user.userId, emoji);
            return (0, response_1.sendSuccess)(res, reaction);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
}
exports.StatusesController = StatusesController;
exports.statusesController = new StatusesController();
