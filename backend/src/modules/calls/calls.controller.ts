import { Response } from 'express';
import { callsService } from './calls.service';
import { sendSuccess } from '../../utils/response';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';

export class CallsController {
  getIceConfig(_req: AuthenticatedRequest, res: Response) {
    const config = callsService.getIceServers();
    return sendSuccess(res, config);
  }

  async getChannelCall(req: AuthenticatedRequest, res: Response) {
    const channelId = req.params.channelId as string;
    const participants = await callsService.getChannelActiveCall(channelId);
    return sendSuccess(res, participants);
  }
}

export const callsController = new CallsController();
