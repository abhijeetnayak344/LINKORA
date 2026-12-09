import { Response } from 'express';
import { rewardService } from './rewards.service';
import { sendSuccess, sendError } from '../../utils/response';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';

export class RewardsController {
  async getDashboard(req: AuthenticatedRequest, res: Response) {
    try {
      const data = await rewardService.getDashboard(req.user!.userId);
      return sendSuccess(res, data);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async checkInStreak(req: AuthenticatedRequest, res: Response) {
    try {
      const result = await rewardService.processDailyStreak(req.user!.userId);
      return sendSuccess(res, result, result.awarded ? `Streak claimed! +${result.points} pts` : 'Already checked in today');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async getStoreCatalog(req: AuthenticatedRequest, res: Response) {
    try {
      const data = await rewardService.getStoreCatalog(req.user!.userId);
      return sendSuccess(res, data);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async redeemItem(req: AuthenticatedRequest, res: Response) {
    try {
      const { itemId, shippingNote } = req.body;
      const result = await rewardService.redeemRewardItem(req.user!.userId, itemId, shippingNote);
      return sendSuccess(res, result, `Successfully redeemed ${result.itemTitle}!`, 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }
}

export const rewardsController = new RewardsController();
