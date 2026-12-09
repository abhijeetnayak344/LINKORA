import { Response } from 'express';
import { usersService } from './users.service';
import { sendSuccess, sendError } from '../../utils/response';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';

export class UsersController {
  async getProfile(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const targetId = id === 'me' ? req.user!.userId : id;
      const user = await usersService.getProfile(targetId);
      return sendSuccess(res, user);
    } catch (err: any) {
      return sendError(res, err.message, 404);
    }
  }

  async updateProfile(req: AuthenticatedRequest, res: Response) {
    try {
      const profile = await usersService.updateProfile(req.user!.userId, req.body);
      return sendSuccess(res, profile, 'Profile updated successfully');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async searchUsers(req: AuthenticatedRequest, res: Response) {
    try {
      const q = (req.query.q as string) || '';
      const users = await usersService.searchUsers(q, req.user!.userId);
      return sendSuccess(res, users);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async getDirectory(req: AuthenticatedRequest, res: Response) {
    try {
      const q = (req.query.q as string) || '';
      const users = await usersService.getDirectory(req.user!.userId, q);
      return sendSuccess(res, users);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }
}

export const usersController = new UsersController();
