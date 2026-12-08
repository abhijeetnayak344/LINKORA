import { Response } from 'express';
import { statusesService } from './statuses.service';
import { sendSuccess, sendError } from '../../utils/response';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';

export class StatusesController {
  async createStatus(req: AuthenticatedRequest, res: Response) {
    try {
      const status = await statusesService.createStatus(req.user!.userId, req.body);
      return sendSuccess(res, status, 'Status posted', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async getFeedStatuses(req: AuthenticatedRequest, res: Response) {
    try {
      const feed = await statusesService.getFeedStatuses(req.user!.userId);
      return sendSuccess(res, feed);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async markViewed(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const view = await statusesService.markStatusViewed(id, req.user!.userId);
      return sendSuccess(res, view);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async reactToStatus(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const { emoji } = req.body;
      const reaction = await statusesService.reactToStatus(id, req.user!.userId, emoji);
      return sendSuccess(res, reaction);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }
}

export const statusesController = new StatusesController();
