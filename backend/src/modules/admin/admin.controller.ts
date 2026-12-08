import { Response } from 'express';
import { adminService } from './admin.service';
import { sendSuccess, sendError } from '../../utils/response';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';

export class AdminController {
  async getAnalytics(_req: AuthenticatedRequest, res: Response) {
    try {
      const data = await adminService.getAnalytics();
      return sendSuccess(res, data);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async listUsers(req: AuthenticatedRequest, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const users = await adminService.listUsers(page, limit);
      return sendSuccess(res, users);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async toggleSuspendUser(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const { reason } = req.body;
      const updated = await adminService.toggleSuspendUser(id, req.user!.userId, reason);
      return sendSuccess(res, updated, updated.isSuspended ? 'User suspended' : 'User unsuspended');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async listReports(_req: AuthenticatedRequest, res: Response) {
    try {
      const reports = await adminService.listReports();
      return sendSuccess(res, reports);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async resolveReport(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const { resolution, notes } = req.body;
      const result = await adminService.resolveReport(id, req.user!.userId, resolution, notes);
      return sendSuccess(res, result);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async getRewardRules(_req: AuthenticatedRequest, res: Response) {
    try {
      const rules = await adminService.getRewardRules();
      return sendSuccess(res, rules);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async updateRewardRule(req: AuthenticatedRequest, res: Response) {
    try {
      const id = req.params.id as string;
      const rule = await adminService.updateRewardRule(id, req.body, req.user!.userId);
      return sendSuccess(res, rule, 'Reward rule updated');
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async getTransactions(req: AuthenticatedRequest, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string) || 30;
      const txns = await adminService.getRecentLedgerTransactions(limit);
      return sendSuccess(res, txns);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }

  async getAuditLogs(req: AuthenticatedRequest, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string) || 30;
      const logs = await adminService.getAuditLogs(limit);
      return sendSuccess(res, logs);
    } catch (err: any) {
      return sendError(res, err.message, 400);
    }
  }
}

export const adminController = new AdminController();
