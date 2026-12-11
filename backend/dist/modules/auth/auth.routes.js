"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("./auth.controller");
const validate_middleware_1 = require("../../middleware/validate.middleware");
const auth_middleware_1 = require("../../middleware/auth.middleware");
const auth_dto_1 = require("./auth.dto");
const router = (0, express_1.Router)();
router.post('/register', (0, validate_middleware_1.validate)(auth_dto_1.registerSchema), (req, res) => auth_controller_1.authController.register(req, res));
router.post('/login', (0, validate_middleware_1.validate)(auth_dto_1.loginSchema), (req, res) => auth_controller_1.authController.login(req, res));
router.get('/invite/:code', (req, res) => auth_controller_1.authController.getInvitePreview(req, res));
router.post('/refresh', (0, validate_middleware_1.validate)(auth_dto_1.refreshSchema), (req, res) => auth_controller_1.authController.refresh(req, res));
router.post('/logout', (req, res) => auth_controller_1.authController.logout(req, res));
router.get('/me', auth_middleware_1.authenticate, (req, res) => auth_controller_1.authController.getMe(req, res));
// Password Reset & Email Verification
router.post('/forgot-password', (0, validate_middleware_1.validate)(auth_dto_1.forgotPasswordSchema), (req, res) => auth_controller_1.authController.forgotPassword(req, res));
router.post('/reset-password', (0, validate_middleware_1.validate)(auth_dto_1.resetPasswordSchema), (req, res) => auth_controller_1.authController.resetPassword(req, res));
router.post('/verify-email', (0, validate_middleware_1.validate)(auth_dto_1.verifyEmailSchema), (req, res) => auth_controller_1.authController.verifyEmail(req, res));
exports.default = router;
