import { Response } from 'express';
import { channelsService } from './channels.service';
import { sendSuccess, sendError } from '../../utils/response';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';

export class ChannelsController {
  async createChannel(req: AuthenticatedRequest, res: Response) {
    try {
      const channel = await channelsService.createChannel(req.user!.userId, req.body);
      return sendSuccess(res, channel, 'Channel created successfully', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async getChannel(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const channel = await channelsService.getChannel(id, req.user!.userId);
      return sendSuccess(res, channel);
    } catch (err: any) {
      return sendError(res, err.message, 404);
    }
  }

  async deleteChannel(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      await channelsService.deleteChannel(id, req.user!.userId);
      return sendSuccess(res, null, 'Channel deleted successfully');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }
}

export const channelsController = new ChannelsController();
