"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.conversationsController = exports.ConversationsController = void 0;
const conversations_service_1 = require("./conversations.service");
const response_1 = require("../../utils/response");
class ConversationsController {
    async getUserConversations(req, res) {
        try {
            const conversations = await conversations_service_1.conversationsService.getUserConversations(req.user.userId);
            return (0, response_1.sendSuccess)(res, conversations);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async getOrCreateDirectConversation(req, res) {
        try {
            const { targetUserId } = req.body;
            const conversation = await conversations_service_1.conversationsService.getOrCreateDirectConversation(req.user.userId, targetUserId);
            return (0, response_1.sendSuccess)(res, conversation);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async createGroupConversation(req, res) {
        try {
            const { name, memberIds } = req.body;
            const conversation = await conversations_service_1.conversationsService.createGroupConversation(req.user.userId, name, memberIds);
            return (0, response_1.sendSuccess)(res, conversation, 'Group created', 201);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
}
exports.ConversationsController = ConversationsController;
exports.conversationsController = new ConversationsController();
