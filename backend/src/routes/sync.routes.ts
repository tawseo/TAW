import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import * as syncController from '../controllers/sync.controller';

const router = Router();

// All sync routes require authentication
router.use(authenticate);

/**
 * POST /api/sync
 * Trigger full data sync (admin only)
 */
router.post('/', authorize('super_admin', 'admin'), async (req, res, next) => {
  try {
    await syncController.triggerSync(req, res);
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/sync/status
 * Get sync status
 */
router.get('/status', async (req, res, next) => {
  try {
    await syncController.getSyncStatus(req, res);
  } catch (error) {
    next(error);
  }
});

export default router;
