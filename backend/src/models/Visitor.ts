import mongoose, { Document, Schema } from 'mongoose';

export enum VisitorStatus {
    Pending = 'Pending',
    CheckedIn = 'CheckedIn',
    CheckedOut = 'CheckedOut',
}

export interface IVisitor extends Document {
    organizationId: mongoose.Types.ObjectId;
    name: string;
    purpose: string;
    hostEmployeeId: mongoose.Types.ObjectId;
    checkInTime?: Date;
    checkOutTime?: Date;
    status: VisitorStatus;
    createdAt: Date;
    updatedAt: Date;
}

const visitorSchema = new Schema<IVisitor>(
    {
        organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
        name: { type: String, required: true },
        purpose: { type: String, required: true },
        hostEmployeeId: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
        checkInTime: { type: Date },
        checkOutTime: { type: Date },
        status: { type: String, enum: Object.values(VisitorStatus), default: VisitorStatus.Pending },
    },
    { timestamps: true }
);

export const Visitor = mongoose.model<IVisitor>('Visitor', visitorSchema);
