import { Router } from 'express';
import { serversController } from './servers.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/', (req, res) => serversController.createServer(req, res));
router.get('/', (req, res) => serversController.getUserServers(req, res));
router.get('/discover', (req, res) => serversController.discoverServers(req, res));
router.post('/join', (req, res) => serversController.joinByInvite(req, res));
router.get('/:id', (req, res) => serversController.getServerDetails(req, res));
router.delete('/:id/leave', (req, res) => serversController.leaveServer(req, res));

export default router;
