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
            const socketManager = req.app.get('socketManager');
            if (socketManager && targetUserId) {
                const formattedForTarget = await conversations_service_1.conversationsService.getFormattedConversationForUser(conversation.id, targetUserId);
                if (formattedForTarget) {
                    socketManager.emitToUser(targetUserId, 'conversation:new', formattedForTarget);
                }
            }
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
            const socketManager = req.app.get('socketManager');
            if (socketManager && Array.isArray(memberIds)) {
                for (const memberId of memberIds) {
                    if (memberId !== req.user.userId) {
                        const formattedForMember = await conversations_service_1.conversationsService.getFormattedConversationForUser(conversation.id, memberId);
                        if (formattedForMember) {
                            socketManager.emitToUser(memberId, 'conversation:new', formattedForMember);
                        }
                    }
                }
            }
            return (0, response_1.sendSuccess)(res, conversation, 'Group created', 201);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async markAsRead(req, res) {
        try {
            const id = req.params.id;
            const result = await conversations_service_1.conversationsService.markConversationRead(id, req.user.userId);
            const socketManager = req.app.get('socketManager');
            if (socketManager) {
                socketManager.emitToConversation(id, 'conversation:read', {
                    conversationId: id,
                    readerId: req.user.userId,
                });
                for (const memberId of result.memberIds) {
                    if (memberId !== req.user.userId) {
                        socketManager.emitToUser(memberId, 'conversation:read', {
                            conversationId: id,
                            readerId: req.user.userId,
                        });
                    }
                }
            }
            return (0, response_1.sendSuccess)(res, { conversationId: id }, 'Marked as read');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
}
exports.ConversationsController = ConversationsController;
exports.conversationsController = new ConversationsController();
