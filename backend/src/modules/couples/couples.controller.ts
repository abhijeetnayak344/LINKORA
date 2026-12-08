import { Response } from 'express';
import { couplesService } from './couples.service';
import { sendSuccess, sendError } from '../../utils/response';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';

export class CouplesController {
  async getProfile(req: AuthenticatedRequest, res: Response) {
    try {
      const profile = await couplesService.getCoupleProfile(req.user!.userId);
      return sendSuccess(res, profile);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async sendInvitation(req: AuthenticatedRequest, res: Response) {
    try {
      const { targetUserId, coupleName } = req.body;
      const couple = await couplesService.sendInvitation(req.user!.userId, targetUserId, coupleName);
      return sendSuccess(res, couple, 'Couple invitation sent! 💖', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async respondInvitation(req: AuthenticatedRequest, res: Response) {
    try {
      const { coupleLinkId, accept } = req.body;
      const result = await couplesService.respondInvitation(req.user!.userId, coupleLinkId, accept);
      return sendSuccess(res, result, accept ? 'Couple Mode activated! ✨' : 'Invitation declined');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async unlink(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      await couplesService.unlink(req.user!.userId, id);
      return sendSuccess(res, null, 'Unlinked Couple Mode');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }
}

export const couplesController = new CouplesController();
