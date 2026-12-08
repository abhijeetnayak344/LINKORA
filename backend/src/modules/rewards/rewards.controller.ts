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
}

export const rewardsController = new RewardsController();
