"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.serversController = exports.ServersController = void 0;
const servers_service_1 = require("./servers.service");
const response_1 = require("../../utils/response");
class ServersController {
    async createServer(req, res) {
        try {
            const server = await servers_service_1.serversService.createServer(req.user.userId, req.body);
            return (0, response_1.sendSuccess)(res, server, 'Server created successfully', 201);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async getUserServers(req, res) {
        try {
            const servers = await servers_service_1.serversService.getUserServers(req.user.userId);
            return (0, response_1.sendSuccess)(res, servers);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async getServerDetails(req, res) {
        try {
            const id = req.params.id;
            const server = await servers_service_1.serversService.getServerDetails(id, req.user.userId);
            return (0, response_1.sendSuccess)(res, server);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 404);
        }
    }
    async discoverServers(_req, res) {
        try {
            const servers = await servers_service_1.serversService.discoverPublicServers();
            return (0, response_1.sendSuccess)(res, servers);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async joinByInvite(req, res) {
        try {
            const { inviteCode } = req.body;
            const result = await servers_service_1.serversService.joinByInvite(inviteCode, req.user.userId);
            return (0, response_1.sendSuccess)(res, result, 'Joined server');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async leaveServer(req, res) {
        try {
            const id = req.params.id;
            await servers_service_1.serversService.leaveServer(id, req.user.userId);
            return (0, response_1.sendSuccess)(res, null, 'Left server successfully');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
}
exports.ServersController = ServersController;
exports.serversController = new ServersController();
