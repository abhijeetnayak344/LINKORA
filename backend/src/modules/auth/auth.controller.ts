import { Request, Response } from 'express';
import { authService } from './auth.service';
import { sendSuccess, sendError } from '../../utils/response';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';

export class AuthController {
  async register(req: Request, res: Response) {
    try {
      const result = await authService.register(req.body);

      // Set refresh token in httpOnly cookie
      res.cookie('linkora_refresh_token', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return sendSuccess(res, result, 'Account registered successfully', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async login(req: Request, res: Response) {
    try {
      const { emailOrUsername, password, inviteCode } = req.body;
      const meta = {
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip || req.socket.remoteAddress,
        inviteCode,
      };

      const result = await authService.login(emailOrUsername, password, meta);

      res.cookie('linkora_refresh_token', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return sendSuccess(res, result, 'Logged in successfully');
    } catch (err: any) {
      return sendError(res, err.message, 401);
    }
  }

  async refresh(req: Request, res: Response) {
    try {
      const token = req.body.refreshToken || req.cookies?.linkora_refresh_token;
      if (!token) {
        return sendError(res, 'Refresh token required', 400);
      }

      const result = await authService.refresh(token);

      res.cookie('linkora_refresh_token', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return sendSuccess(res, result, 'Session refreshed');
    } catch (err: any) {
      return sendError(res, err.message, 401);
    }
  }

  async logout(req: Request, res: Response) {
    try {
      const token = req.body.refreshToken || req.cookies?.linkora_refresh_token;
      await authService.logout(token);

      res.clearCookie('linkora_refresh_token');
      return sendSuccess(res, null, 'Logged out successfully');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async getMe(req: AuthenticatedRequest, res: Response) {
    try {
      const user = await authService.getMe(req.user!.userId);
      return sendSuccess(res, user, 'Current user retrieved');
    } catch (err: any) {
      return sendError(res, err.message, 404);
    }
  }

  async forgotPassword(req: Request, res: Response) {
    try {
      const { emailOrUsername } = req.body;
      const result = await authService.forgotPassword(emailOrUsername);
      return sendSuccess(res, result);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async resetPassword(req: Request, res: Response) {
    try {
      const { token, newPassword } = req.body;
      const result = await authService.resetPassword(token, newPassword);
      return sendSuccess(res, result);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async verifyEmail(req: Request, res: Response) {
    try {
      const { token } = req.body;
      const result = await authService.verifyEmail(token);
      return sendSuccess(res, result);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async getInvitePreview(req: Request, res: Response) {
    try {
      const code = req.params.code as string;
      const preview = await authService.getInvitePreview(code);
      return sendSuccess(res, preview);
    } catch (err: any) {
      return sendError(res, err.message, 404);
    }
  }
}

export const authController = new AuthController();
