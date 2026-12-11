"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyEmailSchema = exports.resetPasswordSchema = exports.forgotPasswordSchema = exports.refreshSchema = exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
exports.registerSchema = zod_1.z.object({
    body: zod_1.z.object({
        email: zod_1.z.string().trim().email('Invalid email address').optional().or(zod_1.z.literal('')),
        username: zod_1.z.preprocess((val) => (typeof val === 'string' ? val.trim().replace(/^@+/, '').replace(/\s+/g, '_') : val), zod_1.z
            .string()
            .min(2, 'User ID must be at least 2 characters')
            .max(30, 'User ID cannot exceed 30 characters')
            .regex(/^[a-zA-Z0-9_.-]+$/, 'User ID can only use letters, numbers, _, ., or -')),
        password: zod_1.z.string().min(4, 'Password must be at least 4 characters'),
        displayName: zod_1.z.string().trim().max(32).optional().or(zod_1.z.literal('')),
        inviteCode: zod_1.z.string().trim().optional(),
    }),
});
exports.loginSchema = zod_1.z.object({
    body: zod_1.z.object({
        emailOrUsername: zod_1.z.string().min(1, 'Email or username is required'),
        password: zod_1.z.string().min(1, 'Password is required'),
        inviteCode: zod_1.z.string().trim().optional(),
    }),
});
exports.refreshSchema = zod_1.z.object({
    body: zod_1.z.object({
        refreshToken: zod_1.z.string().optional(),
    }),
});
exports.forgotPasswordSchema = zod_1.z.object({
    body: zod_1.z.object({
        emailOrUsername: zod_1.z.string().min(1, 'Email or username is required'),
    }),
});
exports.resetPasswordSchema = zod_1.z.object({
    body: zod_1.z.object({
        token: zod_1.z.string().min(1, 'Reset token is required'),
        newPassword: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
    }),
});
exports.verifyEmailSchema = zod_1.z.object({
    body: zod_1.z.object({
        token: zod_1.z.string().min(1, 'Verification token is required'),
    }),
});
