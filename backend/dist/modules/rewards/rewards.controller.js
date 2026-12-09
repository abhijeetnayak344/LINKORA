"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rewardsController = exports.RewardsController = void 0;
const rewards_service_1 = require("./rewards.service");
const response_1 = require("../../utils/response");
class RewardsController {
    async getDashboard(req, res) {
        try {
            const data = await rewards_service_1.rewardService.getDashboard(req.user.userId);
            return (0, response_1.sendSuccess)(res, data);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async checkInStreak(req, res) {
        try {
            const result = await rewards_service_1.rewardService.processDailyStreak(req.user.userId);
            return (0, response_1.sendSuccess)(res, result, result.awarded ? `Streak claimed! +${result.points} pts` : 'Already checked in today');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async getStoreCatalog(req, res) {
        try {
            const data = await rewards_service_1.rewardService.getStoreCatalog(req.user.userId);
            return (0, response_1.sendSuccess)(res, data);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async redeemItem(req, res) {
        try {
            const { itemId, shippingNote } = req.body;
            const result = await rewards_service_1.rewardService.redeemRewardItem(req.user.userId, itemId, shippingNote);
            return (0, response_1.sendSuccess)(res, result, `Successfully redeemed ${result.itemTitle}!`, 201);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
}
exports.RewardsController = RewardsController;
exports.rewardsController = new RewardsController();
