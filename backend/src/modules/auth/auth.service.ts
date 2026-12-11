import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { prisma } from '../../utils/prisma';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt';

export class AuthService {
  private generateInviteCode(): string {
    return `lnk_${crypto.randomBytes(4).toString('hex')}`;
  }

  async ensureInviteCode(userId: string, currentCode?: string | null): Promise<string> {
    if (currentCode) return currentCode;
    const code = this.generateInviteCode();
    await prisma.user.update({
      where: { id: userId },
      data: { inviteCode: code },
    });
    return code;
  }

  async getInvitePreview(inviteCode: string) {
    const cleanCode = inviteCode.trim();
    const inviter = await prisma.user.findUnique({
      where: { inviteCode: cleanCode },
      include: { profile: true },
    });

    if (!inviter || inviter.isSuspended) {
      throw new Error('Invalid or expired invite link');
    }

    return {
      inviteCode: cleanCode,
      inviterId: inviter.id,
      username: inviter.username,
      displayName: inviter.profile?.displayName || inviter.username,
      avatarUrl: inviter.profile?.avatarUrl,
    };
  }

  async connectViaInviteCode(userId: string, inviteCode?: string): Promise<string | null> {
    if (!inviteCode || !inviteCode.trim()) return null;
    const inviter = await prisma.user.findUnique({
      where: { inviteCode: inviteCode.trim() },
    });
    if (!inviter || inviter.isSuspended || inviter.id === userId) {
      return null;
    }

    const existingFriendship = await prisma.friendship.findFirst({
      where: {
        OR: [
          { senderId: inviter.id, receiverId: userId },
          { senderId: userId, receiverId: inviter.id },
        ],
      },
    });

    if (existingFriendship) {
      if (existingFriendship.status === 'BLOCKED') return null;
      if (existingFriendship.status !== 'ACCEPTED') {
        await prisma.friendship.update({
          where: { id: existingFriendship.id },
          data: { status: 'ACCEPTED' },
        });
      }
    } else {
      await prisma.friendship.create({
        data: {
          senderId: inviter.id,
          receiverId: userId,
          status: 'ACCEPTED',
        },
      });
    }

    // Also ensure a DIRECT conversation exists so they can chat immediately
    const existingConv = await prisma.conversation.findFirst({
      where: {
        type: 'DIRECT',
        AND: [
          { members: { some: { userId: inviter.id } } },
          { members: { some: { userId } } },
        ],
      },
    });

    if (existingConv) {
      return existingConv.id;
    }

    const newConv = await prisma.conversation.create({
      data: {
        type: 'DIRECT',
        members: {
          create: [{ userId: inviter.id }, { userId }],
        },
      },
    });

    return newConv.id;
  }

  async register(data: { email?: string; username: string; password: string; displayName?: string; inviteCode?: string }) {
    const cleanUsername = data.username.trim().toLowerCase();
    const resolvedEmail = (data.email && data.email.trim())
      ? data.email.trim().toLowerCase()
      : `${cleanUsername}@linkora.user`;

    const existingEmail = await prisma.user.findUnique({ where: { email: resolvedEmail } });
    if (existingEmail) {
      throw new Error('An account with this email already exists.');
    }

    const existingUsername = await prisma.user.findUnique({ where: { username: cleanUsername } });
    if (existingUsername) {
      throw new Error('This username is already taken. Please choose another.');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.password, salt);
    const verificationToken = crypto.randomBytes(24).toString('hex');
    const inviteCode = this.generateInviteCode();

    // Create user, profile, and initial reward balance in a transaction
    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email: resolvedEmail,
          username: cleanUsername,
          passwordHash,
          inviteCode,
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
      } catch (serverErr) {
        // Non-critical if no server exists yet
        console.warn('Could not auto-join default server:', serverErr);
      }

      return newUser;
    });

    const accessToken = signAccessToken({
      userId: user.id,
      username: user.username,
      isAdmin: user.isAdmin,
    });

    const refreshToken = signRefreshToken({ userId: user.id });

    // Store session
    await prisma.session.create({
      data: {
        userId: user.id,
        refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    // If registered via an invite link, auto-connect with the inviter
    const invitedConversationId = await this.connectViaInviteCode(user.id, data.inviteCode).catch(() => null);

    const { passwordHash: _, ...safeUser } = user;
    return { user: safeUser, accessToken, refreshToken, verificationToken, invitedConversationId };
  }

  async login(emailOrUsername: string, password: string, meta?: { userAgent?: string; ipAddress?: string; inviteCode?: string }) {
    const user = await prisma.user.findFirst({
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

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid credentials');
    }

    const accessToken = signAccessToken({
      userId: user.id,
      username: user.username,
      isAdmin: user.isAdmin,
    });

    const refreshToken = signRefreshToken({ userId: user.id });

    // Save session
    await prisma.session.create({
      data: {
        userId: user.id,
        refreshToken,
        userAgent: meta?.userAgent,
        ipAddress: meta?.ipAddress,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    const inviteCode = await this.ensureInviteCode(user.id, user.inviteCode);
    const invitedConversationId = await this.connectViaInviteCode(user.id, meta?.inviteCode).catch(() => null);

    const { passwordHash: _, ...safeUser } = user;
    return { user: { ...safeUser, inviteCode }, accessToken, refreshToken, invitedConversationId };
  }

  async refresh(refreshToken: string) {
    try {
      const payload = verifyRefreshToken(refreshToken);

      const session = await prisma.session.findUnique({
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
          await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
        }
        throw new Error('Invalid or expired refresh token');
      }

      // Rotate refresh token
      const newRefreshToken = signRefreshToken({ userId: session.user.id });
      const newAccessToken = signAccessToken({
        userId: session.user.id,
        username: session.user.username,
        isAdmin: session.user.isAdmin,
      });

      await prisma.session.update({
        where: { id: session.id },
        data: {
          refreshToken: newRefreshToken,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });

      const { passwordHash: _, ...safeUser } = session.user;
      return { user: safeUser, accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (err: any) {
      throw new Error('Session refresh failed. Please log in again.');
    }
  }

  async logout(refreshToken?: string) {
    if (refreshToken) {
      await prisma.session.deleteMany({
        where: { refreshToken },
      }).catch(() => {});
    }
    return true;
  }

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        rewardBalance: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const inviteCode = await this.ensureInviteCode(user.id, user.inviteCode);

    const { passwordHash: _, ...safeUser } = user;
    return { ...safeUser, inviteCode };
  }

  async forgotPassword(emailOrUsername: string) {
    const user = await prisma.user.findFirst({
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

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.user.update({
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

  async resetPassword(token: string, newPassword: string) {
    const user = await prisma.user.findFirst({
      where: {
        resetPasswordToken: token,
        resetPasswordExpires: { gt: new Date() },
      },
    });

    if (!user) {
      throw new Error('Invalid or expired password reset token');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetPasswordToken: null,
        resetPasswordExpires: null,
      },
    });

    return { message: 'Password updated successfully. You may now log in.' };
  }

  async verifyEmail(token: string) {
    const user = await prisma.user.findFirst({
      where: { verificationToken: token },
    });

    if (!user) {
      throw new Error('Invalid verification token');
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        isVerified: true,
        verificationToken: null,
      },
    });

    return { message: 'Email address verified successfully!' };
  }
}

export const authService = new AuthService();
