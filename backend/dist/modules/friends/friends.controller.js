"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.friendsController = exports.FriendsController = void 0;
const friends_service_1 = require("./friends.service");
const response_1 = require("../../utils/response");
class FriendsController {
    async getFriends(req, res) {
        try {
            const friends = await friends_service_1.friendsService.getFriends(req.user.userId);
            return (0, response_1.sendSuccess)(res, friends);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async sendFriendRequest(req, res) {
        try {
            const { username } = req.body;
            const friendship = await friends_service_1.friendsService.sendFriendRequest(req.user.userId, username);
            return (0, response_1.sendSuccess)(res, friendship, 'Friend request sent', 201);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async respondFriendRequest(req, res) {
        try {
            const { friendshipId, accept } = req.body;
            const result = await friends_service_1.friendsService.respondFriendRequest(req.user.userId, friendshipId, accept);
            return (0, response_1.sendSuccess)(res, result, accept ? 'Friend request accepted' : 'Friend request declined');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async removeFriend(req, res) {
        try {
            const id = req.params.id;
            await friends_service_1.friendsService.removeFriend(req.user.userId, id);
            return (0, response_1.sendSuccess)(res, null, 'Friend removed');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async blockUser(req, res) {
        try {
            const { targetUserId } = req.body;
            const result = await friends_service_1.friendsService.blockUser(req.user.userId, targetUserId);
            return (0, response_1.sendSuccess)(res, result, 'User blocked');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
}
exports.FriendsController = FriendsController;
exports.friendsController = new FriendsController();
