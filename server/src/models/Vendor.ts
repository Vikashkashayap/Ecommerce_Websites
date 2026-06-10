import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IVendor extends Document {
  user: Types.ObjectId;
  storeName: string;
  storeSlug: string;
  description?: string;
  logo?: string;
  banner?: string;
  address?: string;
  gstNumber?: string;
  isApproved: boolean;
  isActive: boolean;
  commissionRate: number;
  rating: number;
  totalSales: number;
  createdAt: Date;
  updatedAt: Date;
}

const vendorSchema = new Schema<IVendor>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    storeName: { type: String, required: true, trim: true },
    storeSlug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String },
    logo: { type: String },
    banner: { type: String },
    address: { type: String },
    gstNumber: { type: String },
    isApproved: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    commissionRate: { type: Number, default: 10 },
    rating: { type: Number, default: 0 },
    totalSales: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Vendor = mongoose.model<IVendor>('Vendor', vendorSchema);
