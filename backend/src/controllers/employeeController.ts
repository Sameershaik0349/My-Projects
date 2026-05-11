import { Request, Response } from 'express';
import { Employee } from '../models/Employee';
import { Activity, ActivityType } from '../models/Activity';

export const getEmployees = async (req: Request, res: Response): Promise<void> => {
    try {
        const employees = await Employee.find({ organizationId: res.locals.organizationId });
        res.status(200).json({ status: 'success', data: employees });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};

export const getEmployeeById = async (req: Request, res: Response): Promise<void> => {
    try {
        const employee = await Employee.findOne({ _id: req.params.id, organizationId: res.locals.organizationId } as any);
        if (!employee) {
            res.status(404).json({ status: 'error', message: 'Employee not found' });
            return;
        }
        res.status(200).json({ status: 'success', data: employee });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};

export const createEmployee = async (req: Request, res: Response): Promise<void> => {
    try {
        const { firstName, lastName, email, department, position } = req.body;
        const employee = await Employee.create({
            organizationId: res.locals.organizationId,
            firstName,
            lastName,
            email,
            department,
            position,
        });

        // Log activity
        await Activity.create({
            organizationId: res.locals.organizationId,
            type: ActivityType.EmployeeAdded,
            description: `New employee "${firstName} ${lastName}" added to ${department} as ${position}`,
            meta: { employeeId: employee._id },
        });

        res.status(201).json({ status: 'success', data: employee });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};

export const updateEmployee = async (req: Request, res: Response): Promise<void> => {
    try {
        const employee = await Employee.findOneAndUpdate(
            { _id: req.params.id, organizationId: res.locals.organizationId } as any,
            req.body,
            { new: true, runValidators: true }
        );
        if (!employee) {
            res.status(404).json({ status: 'error', message: 'Employee not found' });
            return;
        }

        await Activity.create({
            organizationId: res.locals.organizationId,
            type: ActivityType.EmployeeUpdated,
            description: `Employee "${employee.firstName} ${employee.lastName}" profile updated`,
            meta: { employeeId: employee._id },
        });

        res.status(200).json({ status: 'success', data: employee });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};

export const deleteEmployee = async (req: Request, res: Response): Promise<void> => {
    try {
        const employee = await Employee.findOneAndDelete({ _id: req.params.id, organizationId: res.locals.organizationId } as any);
        if (!employee) {
            res.status(404).json({ status: 'error', message: 'Employee not found' });
            return;
        }

        await Activity.create({
            organizationId: res.locals.organizationId,
            type: ActivityType.EmployeeDeleted,
            description: `Employee "${employee.firstName} ${employee.lastName}" removed from the organization`,
        });

        res.status(200).json({ status: 'success', message: 'Employee deleted successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: (error as Error).message });
    }
};
