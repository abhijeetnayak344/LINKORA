"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.messagesController = exports.MessagesController = void 0;
const messages_service_1 = require("./messages.service");
const response_1 = require("../../utils/response");
class MessagesController {
    async getChannelMessages(req, res) {
        try {
            const channelId = req.params.channelId;
            const limit = parseInt(req.query.limit) || 50;
            const cursor = req.query.cursor;
            const messages = await messages_service_1.messagesService.getChannelMessages(channelId, req.user.userId, limit, cursor);
            return (0, response_1.sendSuccess)(res, messages);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 403);
        }
    }
    async getConversationMessages(req, res) {
        try {
            const conversationId = req.params.conversationId;
            const limit = parseInt(req.query.limit) || 50;
            const cursor = req.query.cursor;
            const messages = await messages_service_1.messagesService.getConversationMessages(conversationId, req.user.userId, limit, cursor);
            return (0, response_1.sendSuccess)(res, messages);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 403);
        }
    }
    async sendMessage(req, res) {
        try {
            const ip = req.ip || req.socket.remoteAddress;
            const { message, rewardResult, otherMemberIds } = await messages_service_1.messagesService.sendMessage(req.user.userId, req.body, ip);
            const socketManager = req.app.get('socketManager');
            if (socketManager) {
                if (message.channelId) {
                    socketManager.emitToChannel(message.channelId, 'message:new', message);
                }
                else if (message.conversationId) {
                    socketManager.emitToConversation(message.conversationId, 'message:new', message);
                    // Also notify all participants individually so their conversation sidebar updates in real time
                    for (const memberId of [req.user.userId, ...(otherMemberIds || [])]) {
                        socketManager.emitToUser(memberId, 'conversation:message', {
                            conversationId: message.conversationId,
                            message,
                            isOwn: memberId === req.user.userId,
                        });
                    }
                }
                // If user earned reward or leveled up, notify them
                if (rewardResult.awarded) {
                    socketManager.emitToUser(req.user.userId, 'reward:earned', rewardResult);
                }
            }
            return (0, response_1.sendSuccess)(res, { message, rewardResult }, 'Message sent', 201);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async editMessage(req, res) {
        try {
            const id = req.params.id;
            const { content } = req.body;
            const updated = await messages_service_1.messagesService.editMessage(id, req.user.userId, content);
            const socketManager = req.app.get('socketManager');
            if (socketManager) {
                if (updated.channelId)
                    socketManager.emitToChannel(updated.channelId, 'message:update', updated);
                if (updated.conversationId)
                    socketManager.emitToConversation(updated.conversationId, 'message:update', updated);
            }
            return (0, response_1.sendSuccess)(res, updated, 'Message edited');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async deleteMessage(req, res) {
        try {
            const id = req.params.id;
            const result = await messages_service_1.messagesService.deleteMessage(id, req.user.userId);
            const socketManager = req.app.get('socketManager');
            if (socketManager) {
                if (result.channelId)
                    socketManager.emitToChannel(result.channelId, 'message:delete', { messageId: id });
                if (result.conversationId)
                    socketManager.emitToConversation(result.conversationId, 'message:delete', { messageId: id });
            }
            return (0, response_1.sendSuccess)(res, result, 'Message deleted');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async toggleReaction(req, res) {
        try {
            const id = req.params.id;
            const { emoji } = req.body;
            const result = await messages_service_1.messagesService.toggleReaction(id, req.user.userId, emoji);
            const socketManager = req.app.get('socketManager');
            if (socketManager) {
                socketManager.emitGlobal('message:reaction', { messageId: id, ...result });
                if (result.rewardResult?.awarded) {
                    socketManager.emitToUser(req.user.userId, 'reward:earned', result.rewardResult);
                }
            }
            return (0, response_1.sendSuccess)(res, result);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async togglePin(req, res) {
        try {
            const id = req.params.id;
            const updated = await messages_service_1.messagesService.togglePin(id, req.user.userId);
            return (0, response_1.sendSuccess)(res, updated);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async markConversationRead(req, res) {
        try {
            const conversationId = req.params.conversationId;
            const result = await messages_service_1.messagesService.markConversationAsRead(conversationId, req.user.userId);
            const socketManager = req.app.get('socketManager');
            if (socketManager) {
                socketManager.emitToConversation(conversationId, 'conversation:read', result);
            }
            return (0, response_1.sendSuccess)(res, result);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 403);
        }
    }
}
exports.MessagesController = MessagesController;
exports.messagesController = new MessagesController();
