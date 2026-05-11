import { Request, Response } from 'express';
import { Visitor, VisitorStatus } from '../models/Visitor';
import { Activity, ActivityType } from '../models/Activity';

export const getVisitors = async (req: Request, res: Response): Promise<void> => {
    try {
        const visitors = await Visitor.find({ organizationId: res.locals.organizationId })
            .populate('hostEmployeeId', 'firstName lastName email');
        res.status(200).json({ status: 'success', data: visitors });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};

export const getVisitorById = async (req: Request, res: Response): Promise<void> => {
    try {
        const visitor = await Visitor.findOne({ _id: req.params.id, organizationId: res.locals.organizationId } as any)
            .populate('hostEmployeeId', 'firstName lastName');
        if (!visitor) {
            res.status(404).json({ status: 'error', message: 'Visitor not found' });
            return;
        }
        res.status(200).json({ status: 'success', data: visitor });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};

export const createVisitor = async (req: Request, res: Response): Promise<void> => {
    try {
        const { name, purpose, hostEmployeeId } = req.body;
        const visitor = await Visitor.create({
            organizationId: res.locals.organizationId,
            name,
            purpose,
            hostEmployeeId,
            status: VisitorStatus.Pending,
        });

        await Activity.create({
            organizationId: res.locals.organizationId,
            type: ActivityType.VisitorRegistered,
            description: `Visitor "${name}" registered — purpose: ${purpose}`,
            meta: { visitorId: visitor._id },
        });

        res.status(201).json({ status: 'success', data: visitor });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};

export const updateVisitorStatus = async (req: Request, res: Response): Promise<void> => {
    try {
        const { status } = req.body;
        const updateData: Partial<{ status: VisitorStatus; checkInTime: Date; checkOutTime: Date }> = { status };

        if (status === VisitorStatus.CheckedIn) updateData.checkInTime = new Date();
        if (status === VisitorStatus.CheckedOut) updateData.checkOutTime = new Date();

        const visitor = await Visitor.findOneAndUpdate(
            { _id: req.params.id, organizationId: res.locals.organizationId } as any,
            updateData,
            { new: true, runValidators: true }
        );

        if (!visitor) {
            res.status(404).json({ status: 'error', message: 'Visitor not found' });
            return;
        }

        // Log activity for meaningful status transitions
        if (status === VisitorStatus.CheckedIn) {
            await Activity.create({
                organizationId: res.locals.organizationId,
                type: ActivityType.VisitorCheckedIn,
                description: `Visitor "${visitor.name}" checked in`,
                meta: { visitorId: visitor._id },
            });
        } else if (status === VisitorStatus.CheckedOut) {
            await Activity.create({
                organizationId: res.locals.organizationId,
                type: ActivityType.VisitorCheckedOut,
                description: `Visitor "${visitor.name}" checked out`,
                meta: { visitorId: visitor._id },
            });
        }

        res.status(200).json({ status: 'success', data: visitor });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};
