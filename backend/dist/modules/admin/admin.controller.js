"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminController = exports.AdminController = void 0;
const admin_service_1 = require("./admin.service");
const response_1 = require("../../utils/response");
class AdminController {
    async getAnalytics(_req, res) {
        try {
            const data = await admin_service_1.adminService.getAnalytics();
            return (0, response_1.sendSuccess)(res, data);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async listUsers(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 20;
            const users = await admin_service_1.adminService.listUsers(page, limit);
            return (0, response_1.sendSuccess)(res, users);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async toggleSuspendUser(req, res) {
        try {
            const id = req.params.id;
            const { reason } = req.body;
            const updated = await admin_service_1.adminService.toggleSuspendUser(id, req.user.userId, reason);
            return (0, response_1.sendSuccess)(res, updated, updated.isSuspended ? 'User suspended' : 'User unsuspended');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async listReports(_req, res) {
        try {
            const reports = await admin_service_1.adminService.listReports();
            return (0, response_1.sendSuccess)(res, reports);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async resolveReport(req, res) {
        try {
            const id = req.params.id;
            const { resolution, notes } = req.body;
            const result = await admin_service_1.adminService.resolveReport(id, req.user.userId, resolution, notes);
            return (0, response_1.sendSuccess)(res, result);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async getRewardRules(_req, res) {
        try {
            const rules = await admin_service_1.adminService.getRewardRules();
            return (0, response_1.sendSuccess)(res, rules);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async updateRewardRule(req, res) {
        try {
            const id = req.params.id;
            const rule = await admin_service_1.adminService.updateRewardRule(id, req.body, req.user.userId);
            return (0, response_1.sendSuccess)(res, rule, 'Reward rule updated');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async getTransactions(req, res) {
        try {
            const limit = parseInt(req.query.limit) || 30;
            const txns = await admin_service_1.adminService.getRecentLedgerTransactions(limit);
            return (0, response_1.sendSuccess)(res, txns);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async getAuditLogs(req, res) {
        try {
            const limit = parseInt(req.query.limit) || 30;
            const logs = await admin_service_1.adminService.getAuditLogs(limit);
            return (0, response_1.sendSuccess)(res, logs);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
}
exports.AdminController = AdminController;
exports.adminController = new AdminController();
