"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usersController = exports.UsersController = void 0;
const users_service_1 = require("./users.service");
const response_1 = require("../../utils/response");
class UsersController {
    async getProfile(req, res) {
        try {
            const id = req.params.id;
            const targetId = id === 'me' ? req.user.userId : id;
            const user = await users_service_1.usersService.getProfile(targetId);
            return (0, response_1.sendSuccess)(res, user);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 404);
        }
    }
    async updateProfile(req, res) {
        try {
            const profile = await users_service_1.usersService.updateProfile(req.user.userId, req.body);
            return (0, response_1.sendSuccess)(res, profile, 'Profile updated successfully');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async searchUsers(req, res) {
        try {
            const q = req.query.q || '';
            const users = await users_service_1.usersService.searchUsers(q, req.user.userId);
            return (0, response_1.sendSuccess)(res, users);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async getDirectory(req, res) {
        try {
            const q = req.query.q || '';
            const users = await users_service_1.usersService.getDirectory(req.user.userId, q);
            return (0, response_1.sendSuccess)(res, users);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
}
exports.UsersController = UsersController;
exports.usersController = new UsersController();
