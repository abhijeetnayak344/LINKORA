"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authController = exports.AuthController = void 0;
const auth_service_1 = require("./auth.service");
const response_1 = require("../../utils/response");
class AuthController {
    async register(req, res) {
        try {
            const result = await auth_service_1.authService.register(req.body);
            // Set refresh token in httpOnly cookie
            res.cookie('linkora_refresh_token', result.refreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 7 * 24 * 60 * 60 * 1000,
            });
            return (0, response_1.sendSuccess)(res, result, 'Account registered successfully', 201);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async login(req, res) {
        try {
            const { emailOrUsername, password, inviteCode } = req.body;
            const meta = {
                userAgent: req.headers['user-agent'],
                ipAddress: req.ip || req.socket.remoteAddress,
                inviteCode,
            };
            const result = await auth_service_1.authService.login(emailOrUsername, password, meta);
            res.cookie('linkora_refresh_token', result.refreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 7 * 24 * 60 * 60 * 1000,
            });
            return (0, response_1.sendSuccess)(res, result, 'Logged in successfully');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 401);
        }
    }
    async refresh(req, res) {
        try {
            const token = req.body.refreshToken || req.cookies?.linkora_refresh_token;
            if (!token) {
                return (0, response_1.sendError)(res, 'Refresh token required', 400);
            }
            const result = await auth_service_1.authService.refresh(token);
            res.cookie('linkora_refresh_token', result.refreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 7 * 24 * 60 * 60 * 1000,
            });
            return (0, response_1.sendSuccess)(res, result, 'Session refreshed');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 401);
        }
    }
    async logout(req, res) {
        try {
            const token = req.body.refreshToken || req.cookies?.linkora_refresh_token;
            await auth_service_1.authService.logout(token);
            res.clearCookie('linkora_refresh_token');
            return (0, response_1.sendSuccess)(res, null, 'Logged out successfully');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async getMe(req, res) {
        try {
            const user = await auth_service_1.authService.getMe(req.user.userId);
            return (0, response_1.sendSuccess)(res, user, 'Current user retrieved');
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 404);
        }
    }
    async forgotPassword(req, res) {
        try {
            const { emailOrUsername } = req.body;
            const result = await auth_service_1.authService.forgotPassword(emailOrUsername);
            return (0, response_1.sendSuccess)(res, result);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async resetPassword(req, res) {
        try {
            const { token, newPassword } = req.body;
            const result = await auth_service_1.authService.resetPassword(token, newPassword);
            return (0, response_1.sendSuccess)(res, result);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async verifyEmail(req, res) {
        try {
            const { token } = req.body;
            const result = await auth_service_1.authService.verifyEmail(token);
            return (0, response_1.sendSuccess)(res, result);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 400);
        }
    }
    async getInvitePreview(req, res) {
        try {
            const code = req.params.code;
            const preview = await auth_service_1.authService.getInvitePreview(code);
            return (0, response_1.sendSuccess)(res, preview);
        }
        catch (err) {
            return (0, response_1.sendError)(res, err.message, 404);
        }
    }
}
exports.AuthController = AuthController;
exports.authController = new AuthController();
