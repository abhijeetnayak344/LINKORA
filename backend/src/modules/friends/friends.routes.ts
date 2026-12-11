import { Router } from 'express';
import { friendsController } from './friends.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', (req, res) => friendsController.getFriends(req, res));
router.post('/request', (req, res) => friendsController.sendFriendRequest(req, res));
router.post('/respond', (req, res) => friendsController.respondFriendRequest(req, res));
router.post('/accept-invite', (req, res) => friendsController.acceptInvite(req, res));
router.post('/block', (req, res) => friendsController.blockUser(req, res));
router.delete('/:id', (req, res) => friendsController.removeFriend(req, res));

export default router;
