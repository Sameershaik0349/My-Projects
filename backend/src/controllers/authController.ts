import { Request, Response } from 'express';
import { Organization } from '../models/Organization';
import { User, UserRole } from '../models/User';
import { hashPassword, comparePassword, generateToken } from '../utils/auth';

export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        const { organizationName, subdomain, adminName, adminEmail, password } = req.body;

        // Check if organization exists
        const orgExists = await Organization.findOne({ subdomain });
        if (orgExists) {
            res.status(400).json({ status: 'error', message: 'Organization with this subdomain already exists' });
            return;
        }

        // Create Organization
        const organization = await Organization.create({
            name: organizationName,
            subdomain,
            adminEmail,
        });

        // Hash password
        const hashedPassword = await hashPassword(password);

        // Create Admin User
        const user = await User.create({
            organizationId: organization._id,
            name: adminName,
            email: adminEmail,
            password: hashedPassword,
            role: UserRole.Admin,
        });

        const token = generateToken({
            userId: user._id.toString(),
            organizationId: organization._id.toString(),
            role: user.role,
        });

        res.status(201).json({
            status: 'success',
            data: {
                token,
                organization: { id: organization._id, name: organization.name, subdomain: organization.subdomain },
                user: { id: user._id, name: user.name, email: user.email, role: user.role },
            },
        });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};

export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password, subdomain } = req.body;

        // Find organization by subdomain to ensure user logs into right tenant
        const organization = await Organization.findOne({ subdomain });
        if (!organization) {
            res.status(404).json({ status: 'error', message: 'Organization not found' });
            return;
        }

        // Find user within that organization
        const user = await User.findOne({ email, organizationId: organization._id }).select('+password');
        if (!user || !user.password) {
            res.status(401).json({ status: 'error', message: 'Invalid credentials' });
            return;
        }

        const isMatch = await comparePassword(password, user.password);
        if (!isMatch) {
            res.status(401).json({ status: 'error', message: 'Invalid credentials' });
            return;
        }

        const token = generateToken({
            userId: user._id.toString(),
            organizationId: organization._id.toString(),
            role: user.role,
        });

        res.status(200).json({
            status: 'success',
            data: {
                token,
                user: { id: user._id, name: user.name, email: user.email, role: user.role, organizationId: organization._id },
            },
        });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};
