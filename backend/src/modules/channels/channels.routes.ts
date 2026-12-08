import { Router } from 'express';
import { channelsController } from './channels.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/', (req, res) => channelsController.createChannel(req, res));
router.get('/:id', (req, res) => channelsController.getChannel(req, res));
router.delete('/:id', (req, res) => channelsController.deleteChannel(req, res));

export default router;
