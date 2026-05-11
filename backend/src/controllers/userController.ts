import { Request, Response } from 'express';
import { User, UserRole } from '../models/User';
import { Activity, ActivityType } from '../models/Activity';
import { hashPassword } from '../utils/auth';

export const getTeamMembers = async (req: Request, res: Response): Promise<void> => {
    try {
        const members = await User.find({ organizationId: res.locals.organizationId }).select('-password');
        res.status(200).json({ status: 'success', data: members });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};

export const inviteTeamMember = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, email, role } = req.body;

        // Only Admin can invite
        if (res.locals.role !== UserRole.Admin) {
            res.status(403).json({ status: 'error', message: 'Only Admin can invite team members' });
            return;
        }

        // Check duplicate within same org
        const existing = await User.findOne({ email, organizationId: res.locals.organizationId });
        if (existing) {
            res.status(400).json({ status: 'error', message: 'A user with this email already exists in the organization' });
            return;
        }

        // Default temp password — in production you'd send an email invite
        const tempPassword = await hashPassword('TempPass@123');

        const member = await User.create({
            organizationId: res.locals.organizationId,
            name,
            email,
            password: tempPassword,
            role: role || UserRole.Staff,
        });

        await Activity.create({
            organizationId: res.locals.organizationId,
            type: ActivityType.MemberInvited,
            description: `New team member "${name}" (${role || 'Staff'}) invited`,
        });

        res.status(201).json({
            status: 'success',
            data: { id: member._id, name: member.name, email: member.email, role: member.role },
        });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};

export const updateMemberRole = async (req: Request, res: Response): Promise<void> => {
    try {
        if (res.locals.role !== UserRole.Admin) {
            res.status(403).json({ status: 'error', message: 'Only Admin can change member roles' });
            return;
        }

        const { role } = req.body;
        const member = await User.findOneAndUpdate(
            { _id: req.params.id, organizationId: res.locals.organizationId } as any,
            { role },
            { new: true, runValidators: true }
        ).select('-password');

        if (!member) {
            res.status(404).json({ status: 'error', message: 'Member not found' });
            return;
        }

        res.status(200).json({ status: 'success', data: member });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};

export const deleteMember = async (req: Request, res: Response): Promise<void> => {
    try {
        if (res.locals.role !== UserRole.Admin) {
            res.status(403).json({ status: 'error', message: 'Only Admin can remove team members' });
            return;
        }

        // Prevent self-deletion
        if (req.params.id === res.locals.userId) {
            res.status(400).json({ status: 'error', message: 'You cannot remove yourself' });
            return;
        }

        const member = await User.findOneAndDelete({ _id: req.params.id, organizationId: res.locals.organizationId } as any);
        if (!member) {
            res.status(404).json({ status: 'error', message: 'Member not found' });
            return;
        }

        await Activity.create({
            organizationId: res.locals.organizationId,
            type: ActivityType.MemberRemoved,
            description: `Team member "${member.name}" was removed from the organization`,
        });

        res.status(200).json({ status: 'success', message: 'Member removed successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};

export const updateProfile = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, currentPassword, newPassword } = req.body;

        const user = await User.findById(res.locals.userId).select('+password');
        if (!user) {
            res.status(404).json({ status: 'error', message: 'User not found' });
            return;
        }

        const updateData: any = {};
        if (name) updateData.name = name;

        if (newPassword) {
            if (!currentPassword) {
                res.status(400).json({ status: 'error', message: 'Current password is required to set a new password' });
                return;
            }
            const { comparePassword } = await import('../utils/auth');
            const isMatch = await comparePassword(currentPassword, user.password!);
            if (!isMatch) {
                res.status(401).json({ status: 'error', message: 'Current password is incorrect' });
                return;
            }
            updateData.password = await hashPassword(newPassword);
        }

        const updated = await User.findByIdAndUpdate(res.locals.userId, updateData, { new: true }).select('-password');
        res.status(200).json({ status: 'success', data: updated });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};
