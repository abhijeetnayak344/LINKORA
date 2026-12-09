import { Response } from 'express';
import { conversationsService } from './conversations.service';
import { sendSuccess, sendError } from '../../utils/response';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { SocketManager } from '../../sockets/socket.manager';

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

      const socketManager: SocketManager | undefined = req.app.get('socketManager');
      if (socketManager && targetUserId) {
        const formattedForTarget = await conversationsService.getFormattedConversationForUser(
          conversation.id,
          targetUserId
        );
        if (formattedForTarget) {
          socketManager.emitToUser(targetUserId, 'conversation:new', formattedForTarget);
        }
      }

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

      const socketManager: SocketManager | undefined = req.app.get('socketManager');
      if (socketManager && Array.isArray(memberIds)) {
        for (const memberId of memberIds) {
          if (memberId !== req.user!.userId) {
            const formattedForMember = await conversationsService.getFormattedConversationForUser(
              conversation.id,
              memberId
            );
            if (formattedForMember) {
              socketManager.emitToUser(memberId, 'conversation:new', formattedForMember);
            }
          }
        }
      }

      return sendSuccess(res, conversation, 'Group created', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async markAsRead(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const result = await conversationsService.markConversationRead(id, req.user!.userId);

      const socketManager: SocketManager | undefined = req.app.get('socketManager');
      if (socketManager) {
        socketManager.emitToConversation(id, 'conversation:read', {
          conversationId: id,
          readerId: req.user!.userId,
        });
        for (const memberId of result.memberIds) {
          if (memberId !== req.user!.userId) {
            socketManager.emitToUser(memberId, 'conversation:read', {
              conversationId: id,
              readerId: req.user!.userId,
            });
          }
        }
      }

      return sendSuccess(res, { conversationId: id }, 'Marked as read');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }
}

export const conversationsController = new ConversationsController();
