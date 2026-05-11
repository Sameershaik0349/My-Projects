import mongoose, { Document, Schema } from 'mongoose';

export interface IOrganization extends Document {
    name: string;
    subdomain: string;
    adminEmail: string;
    createdAt: Date;
    updatedAt: Date;
}

const organizationSchema = new Schema<IOrganization>(
    {
        name: { type: String, required: true },
        subdomain: { type: String, required: true, unique: true, lowercase: true, trim: true },
        adminEmail: { type: String, required: true, lowercase: true, trim: true },
    },
    { timestamps: true }
);

export const Organization = mongoose.model<IOrganization>('Organization', organizationSchema);
