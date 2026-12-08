"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.couplesController = exports.CouplesController = void 0;
const couples_service_1 = require("./couples.service");
const response_1 = require("../../utils/response");
class CouplesController {
    async getProfile(req, res) {
        try {
            const profile = await couples_service_1.couplesService.getCoupleProfile(req.user.userId);
            return (0, response_1.sendSuccess)(res, profile);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async sendInvitation(req, res) {
        try {
            const { targetUserId, coupleName } = req.body;
            const couple = await couples_service_1.couplesService.sendInvitation(req.user.userId, targetUserId, coupleName);
            return (0, response_1.sendSuccess)(res, couple, 'Couple invitation sent! 💖', 201);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async respondInvitation(req, res) {
        try {
            const { coupleLinkId, accept } = req.body;
            const result = await couples_service_1.couplesService.respondInvitation(req.user.userId, coupleLinkId, accept);
            return (0, response_1.sendSuccess)(res, result, accept ? 'Couple Mode activated! ✨' : 'Invitation declined');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async unlink(req, res) {
        try {
            const id = req.params.id;
            await couples_service_1.couplesService.unlink(req.user.userId, id);
            return (0, response_1.sendSuccess)(res, null, 'Unlinked Couple Mode');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
}
exports.CouplesController = CouplesController;
exports.couplesController = new CouplesController();
