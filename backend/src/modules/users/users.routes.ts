import { Router } from 'express';
import { usersController } from './users.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/directory', (req, res) => usersController.getDirectory(req, res));
router.get('/search', (req, res) => usersController.searchUsers(req, res));
router.get('/:id', (req, res) => usersController.getProfile(req, res));
router.patch('/profile', (req, res) => usersController.updateProfile(req, res));

export default router;
