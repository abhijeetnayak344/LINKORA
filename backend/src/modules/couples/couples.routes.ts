import { Router } from 'express';
import { couplesController } from './couples.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/profile', (req, res) => couplesController.getProfile(req, res));
router.post('/invite', (req, res) => couplesController.sendInvitation(req, res));
router.post('/respond', (req, res) => couplesController.respondInvitation(req, res));
router.post('/unlink/:id', (req, res) => couplesController.unlink(req, res));

export default router;
