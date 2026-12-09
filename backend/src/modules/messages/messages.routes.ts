import { Router } from 'express';
import { messagesController } from './messages.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/channel/:channelId', (req, res) => messagesController.getChannelMessages(req, res));
router.get('/conversation/:conversationId', (req, res) => messagesController.getConversationMessages(req, res));
router.post('/conversation/:conversationId/read', (req, res) => messagesController.markConversationRead(req, res));
router.post('/', (req, res) => messagesController.sendMessage(req, res));
router.patch('/:id', (req, res) => messagesController.editMessage(req, res));
router.delete('/:id', (req, res) => messagesController.deleteMessage(req, res));
router.post('/:id/react', (req, res) => messagesController.toggleReaction(req, res));
router.post('/:id/pin', (req, res) => messagesController.togglePin(req, res));

export default router;
