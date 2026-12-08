import { Router } from 'express';
import { statusesController } from './statuses.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/', (req, res) => statusesController.createStatus(req, res));
router.get('/feed', (req, res) => statusesController.getFeedStatuses(req, res));
router.post('/:id/view', (req, res) => statusesController.markViewed(req, res));
router.post('/:id/react', (req, res) => statusesController.reactToStatus(req, res));

export default router;
