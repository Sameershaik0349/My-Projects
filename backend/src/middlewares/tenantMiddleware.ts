import { Request, Response, NextFunction } from 'express';

export const tenantFilter = (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !req.user.organizationId) {
        res.status(401).json({ status: 'error', message: 'Organization context missing' });
        return;
    }

    // Inject organizationId, userId, and role into res.locals so all controllers
    // can scope queries and perform role/identity checks without extra DB calls.
    res.locals.organizationId = req.user.organizationId;
    res.locals.userId = req.user.userId;
    res.locals.role = req.user.role;

    next();
};
