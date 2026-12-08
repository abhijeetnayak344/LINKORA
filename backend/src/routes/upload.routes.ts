import { Router, Response } from 'express';
import { upload } from '../middleware/upload.middleware';
import { authenticate, AuthenticatedRequest } from '../middleware/auth.middleware';
import { storageService } from '../utils/storage';
import { sendSuccess, sendError } from '../utils/response';

const router = Router();

router.use(authenticate);

router.post('/', upload.single('file'), async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.file) {
      return sendError(res, 'No file uploaded', 400);
    }

    const uploaded = await storageService.uploadFile(req.file);
    return sendSuccess(res, uploaded, 'File uploaded successfully', 201);
  } catch (err: any) {
    return sendError(res, err.message, 400);
  }
});

export default router;
