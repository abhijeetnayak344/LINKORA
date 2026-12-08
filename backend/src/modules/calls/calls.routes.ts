import { Router } from 'express';
import { callsController } from './calls.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/ice-servers', (req, res) => callsController.getIceConfig(req, res));
router.get('/channel/:channelId', (req, res) => callsController.getChannelCall(req, res));

export default router;
