import { Request, Response } from 'express';
import { Activity } from '../models/Activity';

export const getRecentActivity = async (req: Request, res: Response): Promise<void> => {
    try {
        const limit = parseInt(req.query.limit as string) || 20;
        const activities = await Activity.find({ organizationId: res.locals.organizationId })
            .sort({ createdAt: -1 })
            .limit(limit);
        res.status(200).json({ status: 'success', data: activities });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};

export const getActivityStats = async (req: Request, res: Response): Promise<void> => {
    try {
        const organizationId = res.locals.organizationId;

        // Last 14 days daily breakdown
        const days = 14;
        const result: { date: string; count: number }[] = [];

        for (let i = days - 1; i >= 0; i--) {
            const start = new Date();
            start.setDate(start.getDate() - i);
            start.setHours(0, 0, 0, 0);

            const end = new Date(start);
            end.setHours(23, 59, 59, 999);

            const count = await Activity.countDocuments({
                organizationId,
                createdAt: { $gte: start, $lte: end },
            });

            result.push({ date: start.toISOString().split('T')[0] ?? start.toISOString(), count });
        }

        res.status(200).json({ status: 'success', data: result });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};
