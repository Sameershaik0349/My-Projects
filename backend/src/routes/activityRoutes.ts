import { Router } from 'express';
import { getRecentActivity, getActivityStats } from '../controllers/activityController';
import { protect } from '../middlewares/authMiddleware';
import { tenantFilter } from '../middlewares/tenantMiddleware';

const router = Router();

router.use(protect, tenantFilter);

router.get('/', getRecentActivity);
router.get('/stats', getActivityStats);

export default router;
