import { Response } from 'express';
import { messagesService } from './messages.service';
import { sendSuccess, sendError } from '../../utils/response';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { SocketManager } from '../../sockets/socket.manager';

export class MessagesController {
  async getChannelMessages(req: AuthenticatedRequest, res: Response) {
    try {
      const channelId = req.params.channelId as string;
      const limit = parseInt(req.query.limit as string) || 50;
      const cursor = req.query.cursor as string;

      const messages = await messagesService.getChannelMessages(channelId, req.user!.userId, limit, cursor);
      return sendSuccess(res, messages);
    } catch (err: any) {
      return sendError(res, err.message, 403);
    }
  }

  async getConversationMessages(req: AuthenticatedRequest, res: Response) {
    try {
      const conversationId = req.params.conversationId as string;
      const limit = parseInt(req.query.limit as string) || 50;
      const cursor = req.query.cursor as string;

      const messages = await messagesService.getConversationMessages(conversationId, req.user!.userId, limit, cursor);
      return sendSuccess(res, messages);
    } catch (err: any) {
      return sendError(res, err.message, 403);
    }
  }

  async sendMessage(req: AuthenticatedRequest, res: Response) {
    try {
      const ip = req.ip || req.socket.remoteAddress;
      const { message, rewardResult, otherMemberIds } = await messagesService.sendMessage(
        req.user!.userId,
        req.body,
        ip
      );

      const socketManager: SocketManager | undefined = req.app.get('socketManager');
      if (socketManager) {
        if (message.channelId) {
          socketManager.emitToChannel(message.channelId, 'message:new', message);
        } else if (message.conversationId) {
          socketManager.emitToConversation(message.conversationId, 'message:new', message);
          // Also notify all participants individually so their conversation sidebar updates in real time
          for (const memberId of [req.user!.userId, ...(otherMemberIds || [])]) {
            socketManager.emitToUser(memberId, 'conversation:message', {
              conversationId: message.conversationId,
              message,
              isOwn: memberId === req.user!.userId,
            });
          }
        }

        // If user earned reward or leveled up, notify them
        if (rewardResult.awarded) {
          socketManager.emitToUser(req.user!.userId, 'reward:earned', rewardResult);
        }
      }

      return sendSuccess(res, { message, rewardResult }, 'Message sent', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async editMessage(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const { content } = req.body;
      const updated = await messagesService.editMessage(id, req.user!.userId, content);

      const socketManager: SocketManager | undefined = req.app.get('socketManager');
      if (socketManager) {
        if (updated.channelId) socketManager.emitToChannel(updated.channelId, 'message:update', updated);
        if (updated.conversationId) socketManager.emitToConversation(updated.conversationId, 'message:update', updated);
      }

      return sendSuccess(res, updated, 'Message edited');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async deleteMessage(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const result = await messagesService.deleteMessage(id, req.user!.userId);

      const socketManager: SocketManager | undefined = req.app.get('socketManager');
      if (socketManager) {
        if (result.channelId) socketManager.emitToChannel(result.channelId, 'message:delete', { messageId: id });
        if (result.conversationId) socketManager.emitToConversation(result.conversationId, 'message:delete', { messageId: id });
      }

      return sendSuccess(res, result, 'Message deleted');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async toggleReaction(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const { emoji } = req.body;
      const result = await messagesService.toggleReaction(id, req.user!.userId, emoji);

      const socketManager: SocketManager | undefined = req.app.get('socketManager');
      if (socketManager) {
        socketManager.emitGlobal('message:reaction', { messageId: id, ...result });
        if (result.rewardResult?.awarded) {
          socketManager.emitToUser(req.user!.userId, 'reward:earned', result.rewardResult);
        }
      }

      return sendSuccess(res, result);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async togglePin(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const updated = await messagesService.togglePin(id, req.user!.userId);
      return sendSuccess(res, updated);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async markConversationRead(req: AuthenticatedRequest, res: Response) {
    try {
      const conversationId = req.params.conversationId as string;
      const result = await messagesService.markConversationAsRead(conversationId, req.user!.userId);

      const socketManager: SocketManager | undefined = req.app.get('socketManager');
      if (socketManager) {
        socketManager.emitToConversation(conversationId, 'conversation:read', result);
      }

      return sendSuccess(res, result);
    } catch (err: any) {
      return sendError(res, err.message, 403);
    }
  }
}

export const messagesController = new MessagesController();
