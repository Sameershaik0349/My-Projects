import { Router } from 'express';
import { getDashboardStats } from '../controllers/dashboardController';
import { protect } from '../middlewares/authMiddleware';
import { tenantFilter } from '../middlewares/tenantMiddleware';

const router = Router();

router.use(protect, tenantFilter);

router.get('/stats', getDashboardStats);

export default router;
