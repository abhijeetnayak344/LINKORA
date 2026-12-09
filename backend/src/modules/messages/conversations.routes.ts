import { Router } from 'express';
import { conversationsController } from './conversations.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', (req, res) => conversationsController.getUserConversations(req, res));
router.post('/direct', (req, res) => conversationsController.getOrCreateDirectConversation(req, res));
router.post('/group', (req, res) => conversationsController.createGroupConversation(req, res));
router.post('/:id/read', (req, res) => conversationsController.markAsRead(req, res));

export default router;
