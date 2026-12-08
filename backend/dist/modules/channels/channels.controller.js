"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.channelsController = exports.ChannelsController = void 0;
const channels_service_1 = require("./channels.service");
const response_1 = require("../../utils/response");
class ChannelsController {
    async createChannel(req, res) {
        try {
            const channel = await channels_service_1.channelsService.createChannel(req.user.userId, req.body);
            return (0, response_1.sendSuccess)(res, channel, 'Channel created successfully', 201);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async getChannel(req, res) {
        try {
            const id = req.params.id;
            const channel = await channels_service_1.channelsService.getChannel(id, req.user.userId);
            return (0, response_1.sendSuccess)(res, channel);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 404);
        }
    }
    async deleteChannel(req, res) {
        try {
            const id = req.params.id;
            await channels_service_1.channelsService.deleteChannel(id, req.user.userId);
            return (0, response_1.sendSuccess)(res, null, 'Channel deleted successfully');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
}
exports.ChannelsController = ChannelsController;
exports.channelsController = new ChannelsController();
