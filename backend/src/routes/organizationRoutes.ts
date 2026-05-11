import { Router } from 'express';
import { getOrganization, updateOrganization } from '../controllers/organizationController';
import { protect } from '../middlewares/authMiddleware';
import { authorize } from '../middlewares/roleMiddleware';
import { tenantFilter } from '../middlewares/tenantMiddleware';
import { UserRole } from '../models/User';

const router = Router();

router.use(protect, tenantFilter);

router
    .route('/')
    .get(getOrganization)
    .put(authorize(UserRole.Admin), updateOrganization);

export default router;
