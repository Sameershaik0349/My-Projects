import mongoose, { Document, Schema } from 'mongoose';

export enum UserRole {
    Admin = 'Admin',
    Manager = 'Manager',
    Staff = 'Staff',
}

export interface IUser extends Document {
    organizationId: mongoose.Types.ObjectId;
    name: string;
    email: string;
    password?: string;
    role: UserRole;
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<IUser>(
    {
        organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
        name: { type: String, required: true },
        email: { type: String, required: true, lowercase: true, trim: true },
        password: { type: String, select: false },
        role: { type: String, enum: Object.values(UserRole), default: UserRole.Staff },
    },
    { timestamps: true }
);

// Compound index to ensure email is unique within an organization
userSchema.index({ organizationId: 1, email: 1 }, { unique: true });

export const User = mongoose.model<IUser>('User', userSchema);
