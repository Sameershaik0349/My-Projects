import { Request, Response } from 'express';
import { Organization } from '../models/Organization';
import { Activity, ActivityType } from '../models/Activity';

export const getOrganization = async (req: Request, res: Response): Promise<void> => {
    try {
        const organization = await Organization.findById(res.locals.organizationId);
        if (!organization) {
            res.status(404).json({ status: 'error', message: 'Organization not found' });
            return;
        }
        res.status(200).json({ status: 'success', data: organization });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};

export const updateOrganization = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, adminEmail } = req.body;
        // Subdomain is intentionally NOT updatable to prevent tenant collision
        const organization = await Organization.findByIdAndUpdate(
            res.locals.organizationId,
            { name, adminEmail },
            { new: true, runValidators: true }
        );
        if (!organization) {
            res.status(404).json({ status: 'error', message: 'Organization not found' });
            return;
        }

        await Activity.create({
            organizationId: res.locals.organizationId,
            type: ActivityType.OrgUpdated,
            description: `Organization profile updated: name set to "${name}"`,
        });

        res.status(200).json({ status: 'success', data: organization });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};
