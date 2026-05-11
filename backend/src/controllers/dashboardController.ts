import { Request, Response } from 'express';
import { Employee } from '../models/Employee';
import { Visitor, VisitorStatus } from '../models/Visitor';

export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
    try {
        const organizationId = res.locals.organizationId;

        const employeeCount = await Employee.countDocuments({ organizationId });
        const visitorCount = await Visitor.countDocuments({ organizationId });

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const visitorsToday = await Visitor.countDocuments({
            organizationId,
            createdAt: { $gte: today }
        });

        const activeVisitors = await Visitor.countDocuments({
            organizationId,
            status: VisitorStatus.CheckedIn
        });

        res.status(200).json({
            status: 'success',
            data: {
                totalEmployees: employeeCount,
                totalVisitors: visitorCount,
                visitorsToday,
                activeVisitors
            }
        });

    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};
