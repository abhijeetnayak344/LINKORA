import { Response } from 'express';
import { notificationsService } from './notifications.service';
import { sendSuccess, sendError } from '../../utils/response';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';

export class NotificationsController {
  async getNotifications(req: AuthenticatedRequest, res: Response) {
    try {
      const list = await notificationsService.getNotifications(req.user!.userId);
      return sendSuccess(res, list);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async markAsRead(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const updated = await notificationsService.markAsRead(id, req.user!.userId);
      return sendSuccess(res, updated);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async markAllAsRead(req: AuthenticatedRequest, res: Response) {
    try {
      await notificationsService.markAllAsRead(req.user!.userId);
      return sendSuccess(res, null, 'All marked as read');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }
}

export const notificationsController = new NotificationsController();
