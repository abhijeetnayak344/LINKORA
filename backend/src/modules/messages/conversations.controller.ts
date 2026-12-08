import { Response } from 'express';
import { conversationsService } from './conversations.service';
import { sendSuccess, sendError } from '../../utils/response';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';

export class ConversationsController {
  async getUserConversations(req: AuthenticatedRequest, res: Response) {
    try {
      const conversations = await conversationsService.getUserConversations(req.user!.userId);
      return sendSuccess(res, conversations);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async getOrCreateDirectConversation(req: AuthenticatedRequest, res: Response) {
    try {
      const { targetUserId } = req.body;
      const conversation = await conversationsService.getOrCreateDirectConversation(
        req.user!.userId,
        targetUserId
      );
      return sendSuccess(res, conversation);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async createGroupConversation(req: AuthenticatedRequest, res: Response) {
    try {
      const { name, memberIds } = req.body;
      const conversation = await conversationsService.createGroupConversation(
        req.user!.userId,
        name,
        memberIds
      );
      return sendSuccess(res, conversation, 'Group created', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }
}

export const conversationsController = new ConversationsController();
