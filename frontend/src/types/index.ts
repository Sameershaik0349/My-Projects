export const UserRole = {
    Admin: 'Admin',
    Manager: 'Manager',
    Staff: 'Staff',
} as const;

export type UserRole = typeof UserRole[keyof typeof UserRole];

export interface User {
    _id: string;
    id?: string;
    name: string;
    email: string;
    role: UserRole;
    organizationId: string;
    createdAt?: string;
}

export interface Organization {
    _id?: string;
    id?: string;
    name: string;
    subdomain: string;
    adminEmail?: string;
    createdAt?: string;
}

export interface Employee {
    _id: string;
    organizationId: string;
    firstName: string;
    lastName: string;
    email: string;
    department: string;
    position: string;
    createdAt: string;
    updatedAt: string;
}

export const VisitorStatus = {
    Pending: 'Pending',
    CheckedIn: 'CheckedIn',
    CheckedOut: 'CheckedOut',
} as const;

export type VisitorStatus = typeof VisitorStatus[keyof typeof VisitorStatus];

export interface Visitor {
    _id: string;
    organizationId: string;
    name: string;
    purpose: string;
    status: VisitorStatus;
    hostEmployeeId: Employee | string; // Can be populated
    checkInTime?: string;
    checkOutTime?: string;
    createdAt: string;
    updatedAt: string;
}

export interface Activity {
    _id: string;
    organizationId: string;
    type: string;
    description: string;
    meta?: Record<string, any>;
    createdAt: string;
    updatedAt: string;
}

export interface ActivityStat {
    date: string;
    count: number;
}
