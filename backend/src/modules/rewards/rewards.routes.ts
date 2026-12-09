import { Router } from 'express';
import { rewardsController } from './rewards.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/dashboard', (req, res) => rewardsController.getDashboard(req, res));
router.post('/streak/claim', (req, res) => rewardsController.checkInStreak(req, res));
router.get('/store', (req, res) => rewardsController.getStoreCatalog(req, res));
router.post('/redeem', (req, res) => rewardsController.redeemItem(req, res));

export default router;
