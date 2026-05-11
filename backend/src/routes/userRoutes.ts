import { Router } from 'express';
import { getTeamMembers, inviteTeamMember, updateMemberRole, deleteMember, updateProfile } from '../controllers/userController';
import { protect } from '../middlewares/authMiddleware';
import { tenantFilter } from '../middlewares/tenantMiddleware';

const router = Router();

router.use(protect, tenantFilter);

// Profile update (any authenticated user)
router.put('/me', updateProfile);

// Team management (role-checks done inside controllers)
router.route('/').get(getTeamMembers).post(inviteTeamMember);
router.route('/:id').put(updateMemberRole).delete(deleteMember);

export default router;
