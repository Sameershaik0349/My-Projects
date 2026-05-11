import mongoose, { Document, Schema } from 'mongoose';

export enum ActivityType {
    EmployeeAdded = 'employee_added',
    EmployeeUpdated = 'employee_updated',
    EmployeeDeleted = 'employee_deleted',
    VisitorCheckedIn = 'visitor_checked_in',
    VisitorCheckedOut = 'visitor_checked_out',
    VisitorRegistered = 'visitor_registered',
    MemberInvited = 'member_invited',
    MemberRemoved = 'member_removed',
    OrgUpdated = 'org_updated',
}

export interface IActivity extends Document {
    organizationId: mongoose.Types.ObjectId;
    type: ActivityType;
    description: string;
    meta?: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
}

const activitySchema = new Schema<IActivity>(
    {
        organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
        type: { type: String, enum: Object.values(ActivityType), required: true },
        description: { type: String, required: true },
        meta: { type: Schema.Types.Mixed },
    },
    { timestamps: true }
);

activitySchema.index({ organizationId: 1, createdAt: -1 });

export const Activity = mongoose.model<IActivity>('Activity', activitySchema);
