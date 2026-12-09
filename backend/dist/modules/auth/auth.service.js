"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = exports.AuthService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const crypto_1 = __importDefault(require("crypto"));
const prisma_1 = require("../../utils/prisma");
const jwt_1 = require("../../utils/jwt");
class AuthService {
    async register(data) {
        const cleanUsername = data.username.trim().toLowerCase();
        const resolvedEmail = (data.email && data.email.trim())
            ? data.email.trim().toLowerCase()
            : `${cleanUsername}@linkora.user`;
        const existingEmail = await prisma_1.prisma.user.findUnique({ where: { email: resolvedEmail } });
        if (existingEmail) {
            throw new Error('An account with this email already exists.');
        }
        const existingUsername = await prisma_1.prisma.user.findUnique({ where: { username: cleanUsername } });
        if (existingUsername) {
            throw new Error('This username is already taken. Please choose another.');
        }
        const salt = await bcryptjs_1.default.genSalt(10);
        const passwordHash = await bcryptjs_1.default.hash(data.password, salt);
        const verificationToken = crypto_1.default.randomBytes(24).toString('hex');
        // Create user, profile, and initial reward balance in a transaction
        const user = await prisma_1.prisma.$transaction(async (tx) => {
            const newUser = await tx.user.create({
                data: {
                    email: resolvedEmail,
                    username: cleanUsername,
                    passwordHash,
                    isVerified: false,
                    verificationToken,
                    profile: {
                        create: {
                            displayName: data.displayName || data.username,
                            avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${cleanUsername}`,
                            bio: 'Welcome to my LINKORA profile!',
                            customStatus: 'Exploring Linkora',
                            presence: 'ONLINE',
                        },
                    },
                    rewardBalance: {
                        create: {
                            currentBalance: 50, // Welcome bonus!
                            totalEarned: 50,
                            level: 1,
                            xp: 50,
                            currentStreak: 1,
                            highestStreak: 1,
                            lastActiveDate: new Date().toISOString().split('T')[0],
                        },
                    },
                },
                include: {
                    profile: true,
                    rewardBalance: true,
                },
            });
            // Record welcome bonus transaction
            await tx.rewardTransaction.create({
                data: {
                    userId: newUser.id,
                    amount: 50,
                    balanceAfter: 50,
                    type: 'BONUS',
                    idempotencyKey: `welcome-bonus-${newUser.id}`,
                    description: 'Welcome to LINKORA registration bonus',
                },
            });
            // Automatically enroll user in the default public community server if available
            try {
                const defaultServer = await tx.server.findFirst({
                    where: {
                        OR: [
                            { name: { contains: 'Global Community' } },
                            { isPublic: true },
                        ],
                    },
                    orderBy: { createdAt: 'asc' },
                });
                if (defaultServer) {
                    await tx.serverMember.create({
                        data: {
                            serverId: defaultServer.id,
                            userId: newUser.id,
                            role: 'MEMBER',
                        },
                    });
                }
            }
            catch (serverErr) {
                // Non-critical if no server exists yet
                console.warn('Could not auto-join default server:', serverErr);
            }
            return newUser;
        });
        const accessToken = (0, jwt_1.signAccessToken)({
            userId: user.id,
            username: user.username,
            isAdmin: user.isAdmin,
        });
        const refreshToken = (0, jwt_1.signRefreshToken)({ userId: user.id });
        // Store session
        await prisma_1.prisma.session.create({
            data: {
                userId: user.id,
                refreshToken,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
        });
        const { passwordHash: _, ...safeUser } = user;
        return { user: safeUser, accessToken, refreshToken, verificationToken };
    }
    async login(emailOrUsername, password, meta) {
        const user = await prisma_1.prisma.user.findFirst({
            where: {
                OR: [
                    { email: emailOrUsername.toLowerCase() },
                    { username: emailOrUsername.toLowerCase() },
                ],
            },
            include: {
                profile: true,
                rewardBalance: true,
            },
        });
        if (!user) {
            throw new Error('Invalid credentials');
        }
        if (user.isSuspended) {
            throw new Error('This account has been suspended. Please contact platform administrators.');
        }
        const isMatch = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!isMatch) {
            throw new Error('Invalid credentials');
        }
        const accessToken = (0, jwt_1.signAccessToken)({
            userId: user.id,
            username: user.username,
            isAdmin: user.isAdmin,
        });
        const refreshToken = (0, jwt_1.signRefreshToken)({ userId: user.id });
        // Save session
        await prisma_1.prisma.session.create({
            data: {
                userId: user.id,
                refreshToken,
                userAgent: meta?.userAgent,
                ipAddress: meta?.ipAddress,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
        });
        const { passwordHash: _, ...safeUser } = user;
        return { user: safeUser, accessToken, refreshToken };
    }
    async refresh(refreshToken) {
        try {
            const payload = (0, jwt_1.verifyRefreshToken)(refreshToken);
            const session = await prisma_1.prisma.session.findUnique({
                where: { refreshToken },
                include: {
                    user: {
                        include: {
                            profile: true,
                            rewardBalance: true,
                        },
                    },
                },
            });
            if (!session || session.expiresAt < new Date()) {
                if (session) {
                    await prisma_1.prisma.session.delete({ where: { id: session.id } }).catch(() => { });
                }
                throw new Error('Invalid or expired refresh token');
            }
            // Rotate refresh token
            const newRefreshToken = (0, jwt_1.signRefreshToken)({ userId: session.user.id });
            const newAccessToken = (0, jwt_1.signAccessToken)({
                userId: session.user.id,
                username: session.user.username,
                isAdmin: session.user.isAdmin,
            });
            await prisma_1.prisma.session.update({
                where: { id: session.id },
                data: {
                    refreshToken: newRefreshToken,
                    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                },
            });
            const { passwordHash: _, ...safeUser } = session.user;
            return { user: safeUser, accessToken: newAccessToken, refreshToken: newRefreshToken };
        }
        catch (err) {
            throw new Error('Session refresh failed. Please log in again.');
        }
    }
    async logout(refreshToken) {
        if (refreshToken) {
            await prisma_1.prisma.session.deleteMany({
                where: { refreshToken },
            }).catch(() => { });
        }
        return true;
    }
    async getMe(userId) {
        const user = await prisma_1.prisma.user.findUnique({
            where: { id: userId },
            include: {
                profile: true,
                rewardBalance: true,
            },
        });
        if (!user) {
            throw new Error('User not found');
        }
        const { passwordHash: _, ...safeUser } = user;
        return safeUser;
    }
    async forgotPassword(emailOrUsername) {
        const user = await prisma_1.prisma.user.findFirst({
            where: {
                OR: [
                    { email: emailOrUsername.toLowerCase() },
                    { username: emailOrUsername.toLowerCase() },
                ],
            },
        });
        if (!user) {
            // Do not disclose whether email exists for security
            return { message: 'If an account exists, a password reset link has been dispatched.' };
        }
        const resetToken = crypto_1.default.randomBytes(32).toString('hex');
        const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
        await prisma_1.prisma.user.update({
            where: { id: user.id },
            data: {
                resetPasswordToken: resetToken,
                resetPasswordExpires: resetExpires,
            },
        });
        return {
            message: 'Password reset token generated successfully',
            resetToken, // Returned for dev/testing workflows
        };
    }
    async resetPassword(token, newPassword) {
        const user = await prisma_1.prisma.user.findFirst({
            where: {
                resetPasswordToken: token,
                resetPasswordExpires: { gt: new Date() },
            },
        });
        if (!user) {
            throw new Error('Invalid or expired password reset token');
        }
        const salt = await bcryptjs_1.default.genSalt(10);
        const passwordHash = await bcryptjs_1.default.hash(newPassword, salt);
        await prisma_1.prisma.user.update({
            where: { id: user.id },
            data: {
                passwordHash,
                resetPasswordToken: null,
                resetPasswordExpires: null,
            },
        });
        return { message: 'Password updated successfully. You may now log in.' };
    }
    async verifyEmail(token) {
        const user = await prisma_1.prisma.user.findFirst({
            where: { verificationToken: token },
        });
        if (!user) {
            throw new Error('Invalid verification token');
        }
        await prisma_1.prisma.user.update({
            where: { id: user.id },
            data: {
                isVerified: true,
                verificationToken: null,
            },
        });
        return { message: 'Email address verified successfully!' };
    }
}
exports.AuthService = AuthService;
exports.authService = new AuthService();
