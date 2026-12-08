import { Response } from 'express';
import { serversService } from './servers.service';
import { sendSuccess, sendError } from '../../utils/response';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';

export class ServersController {
  async createServer(req: AuthenticatedRequest, res: Response) {
    try {
      const server = await serversService.createServer(req.user!.userId, req.body);
      return sendSuccess(res, server, 'Server created successfully', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async getUserServers(req: AuthenticatedRequest, res: Response) {
    try {
      const servers = await serversService.getUserServers(req.user!.userId);
      return sendSuccess(res, servers);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async getServerDetails(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const server = await serversService.getServerDetails(id, req.user!.userId);
      return sendSuccess(res, server);
    } catch (err: any) {
      return sendError(res, err.message, 404);
    }
  }

  async discoverServers(_req: AuthenticatedRequest, res: Response) {
    try {
      const servers = await serversService.discoverPublicServers();
      return sendSuccess(res, servers);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async joinByInvite(req: AuthenticatedRequest, res: Response) {
    try {
      const { inviteCode } = req.body;
      const result = await serversService.joinByInvite(inviteCode, req.user!.userId);
      return sendSuccess(res, result, 'Joined server');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async leaveServer(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      await serversService.leaveServer(id, req.user!.userId);
      return sendSuccess(res, null, 'Left server successfully');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }
}

export const serversController = new ServersController();
