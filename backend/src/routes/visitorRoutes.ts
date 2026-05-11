import { Router } from 'express';
import { getVisitors, getVisitorById, createVisitor, updateVisitorStatus } from '../controllers/visitorController';
import { protect } from '../middlewares/authMiddleware';
import { authorize } from '../middlewares/roleMiddleware';
import { tenantFilter } from '../middlewares/tenantMiddleware';
import { UserRole } from '../models/User';

const router = Router();

router.use(protect, tenantFilter);

router
    .route('/')
    .get(getVisitors)
    .post(authorize(UserRole.Admin, UserRole.Manager, UserRole.Staff), createVisitor);

router
    .route('/:id')
    .get(getVisitorById);

router
    .route('/:id/status')
    .patch(authorize(UserRole.Admin, UserRole.Manager, UserRole.Staff), updateVisitorStatus);

export default router;
