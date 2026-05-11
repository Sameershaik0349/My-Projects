import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../models/User';

export const authorize = (...roles: UserRole[]) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        if (!req.user) {
            res.status(401).json({ status: 'error', message: 'Not authorized' });
            return;
        }

        if (!roles.includes(req.user.role)) {
            res.status(403).json({
                status: 'error',
                message: `User role ${req.user.role} is not authorized to access this route`,
            });
            return;
        }

        next();
    };
};
