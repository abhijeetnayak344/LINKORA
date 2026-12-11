import { Response } from 'express';
import { friendsService } from './friends.service';
import { authService } from '../auth/auth.service';
import { conversationsService } from '../messages/conversations.service';
import { sendSuccess, sendError } from '../../utils/response';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';

export class FriendsController {
  async getFriends(req: AuthenticatedRequest, res: Response) {
    try {
      const friends = await friendsService.getFriends(req.user!.userId);
      return sendSuccess(res, friends);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async sendFriendRequest(req: AuthenticatedRequest, res: Response) {
    try {
      const { username } = req.body;
      const friendship = await friendsService.sendFriendRequest(req.user!.userId, username);
      return sendSuccess(res, friendship, 'Friend request sent', 201);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async respondFriendRequest(req: AuthenticatedRequest, res: Response) {
    try {
      const { friendshipId, accept } = req.body;
      const result = await friendsService.respondFriendRequest(req.user!.userId, friendshipId, accept);
      return sendSuccess(res, result, accept ? 'Friend request accepted' : 'Friend request declined');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async removeFriend(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      await friendsService.removeFriend(req.user!.userId, id);
      return sendSuccess(res, null, 'Friend removed');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async blockUser(req: AuthenticatedRequest, res: Response) {
    try {
      const { targetUserId } = req.body;
      const result = await friendsService.blockUser(req.user!.userId, targetUserId);
      return sendSuccess(res, result, 'User blocked');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async acceptInvite(req: AuthenticatedRequest, res: Response) {
    try {
      const { inviteCode } = req.body;
      if (!inviteCode) {
        return sendError(res, 'Invite code is required', 400);
      }
      const conversationId = await authService.connectViaInviteCode(req.user!.userId, inviteCode);
      if (!conversationId) {
        return sendError(res, 'Invalid invite link or cannot connect with yourself', 400);
      }
      const conversation = await conversationsService.getFormattedConversationForUser(
        conversationId,
        req.user!.userId
      );
      return sendSuccess(res, { conversationId, conversation }, 'Connected via invite link');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }
}

export const friendsController = new FriendsController();
