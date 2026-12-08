import { Router } from 'express';
import { adminController } from './admin.controller';
import { authenticate, requireAdmin } from '../../middleware/auth.middleware';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/analytics', (req, res) => adminController.getAnalytics(req, res));
router.get('/users', (req, res) => adminController.listUsers(req, res));
router.post('/users/:id/suspend', (req, res) => adminController.toggleSuspendUser(req, res));
router.get('/reports', (req, res) => adminController.listReports(req, res));
router.post('/reports/:id/resolve', (req, res) => adminController.resolveReport(req, res));
router.get('/reward-rules', (req, res) => adminController.getRewardRules(req, res));
router.patch('/reward-rules/:id', (req, res) => adminController.updateRewardRule(req, res));
router.get('/transactions', (req, res) => adminController.getTransactions(req, res));
router.get('/audit-logs', (req, res) => adminController.getAuditLogs(req, res));

export default router;
