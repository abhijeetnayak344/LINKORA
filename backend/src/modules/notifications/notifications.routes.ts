import { Router } from 'express';
import { notificationsController } from './notifications.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', (req, res) => notificationsController.getNotifications(req, res));
router.patch('/:id/read', (req, res) => notificationsController.markAsRead(req, res));
router.post('/read-all', (req, res) => notificationsController.markAllAsRead(req, res));

export default router;
