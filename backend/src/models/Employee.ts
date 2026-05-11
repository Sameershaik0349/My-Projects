import mongoose, { Document, Schema } from 'mongoose';

export interface IEmployee extends Document {
    organizationId: mongoose.Types.ObjectId;
    firstName: string;
    lastName: string;
    email: string;
    department: string;
    position: string;
    createdAt: Date;
    updatedAt: Date;
}

const employeeSchema = new Schema<IEmployee>(
    {
        organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        email: { type: String, required: true, lowercase: true, trim: true },
        department: { type: String, required: true },
        position: { type: String, required: true },
    },
    { timestamps: true }
);

employeeSchema.index({ organizationId: 1, email: 1 }, { unique: true });

export const Employee = mongoose.model<IEmployee>('Employee', employeeSchema);
