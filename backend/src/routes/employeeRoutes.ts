import { Router } from 'express';
import { getEmployees, getEmployeeById, createEmployee, updateEmployee, deleteEmployee } from '../controllers/employeeController';
import { protect } from '../middlewares/authMiddleware';
import { authorize } from '../middlewares/roleMiddleware';
import { tenantFilter } from '../middlewares/tenantMiddleware';
import { UserRole } from '../models/User';

const router = Router();

// All routes require authentication and tenant filter
router.use(protect, tenantFilter);

router
    .route('/')
    .get(getEmployees)
    .post(authorize(UserRole.Admin, UserRole.Manager), createEmployee);

router
    .route('/:id')
    .get(getEmployeeById)
    .put(authorize(UserRole.Admin, UserRole.Manager), updateEmployee)
    .delete(authorize(UserRole.Admin, UserRole.Manager), deleteEmployee);

export default router;
