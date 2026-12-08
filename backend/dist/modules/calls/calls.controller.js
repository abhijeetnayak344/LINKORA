"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.callsController = exports.CallsController = void 0;
const calls_service_1 = require("./calls.service");
const response_1 = require("../../utils/response");
class CallsController {
    getIceConfig(_req, res) {
        const config = calls_service_1.callsService.getIceServers();
        return (0, response_1.sendSuccess)(res, config);
    }
    async getChannelCall(req, res) {
        const channelId = req.params.channelId;
        const participants = await calls_service_1.callsService.getChannelActiveCall(channelId);
        return (0, response_1.sendSuccess)(res, participants);
    }
}
exports.CallsController = CallsController;
exports.callsController = new CallsController();
