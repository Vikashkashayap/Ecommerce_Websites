import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IProductVariant {
  name: string;
  sku: string;
  price: number;
  comparePrice?: number;
  stock: number;
  lowStockThreshold: number;
  attributes: Record<string, string>;
  images: string[];
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  images: string[];
  category: Types.ObjectId;
  brand?: Types.ObjectId;
  vendor: Types.ObjectId;
  basePrice: number;
  comparePrice?: number;
  variants: IProductVariant[];
  stock: number;
  lowStockThreshold: number;
  sku: string;
  tags: string[];
  rating: number;
  numReviews: number;
  isFeatured: boolean;
  isPopular: boolean;
  isTopRated: boolean;
  isNewArrival: boolean;
  isDealOfDay: boolean;
  isFlashSale: boolean;
  flashSaleEndsAt?: Date;
  discountPercent?: number;
  isActive: boolean;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: Date;
  updatedAt: Date;
}

const variantSchema = new Schema<IProductVariant>(
  {
    name: { type: String, required: true },
    sku: { type: String, required: true },
    price: { type: Number, required: true },
    comparePrice: { type: Number },
    stock: { type: Number, default: 0 },
    lowStockThreshold: { type: Number, default: 5 },
    attributes: { type: Map, of: String },
    images: [{ type: String }],
  },
  { _id: true }
);

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    shortDescription: { type: String },
    images: [{ type: String }],
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    brand: { type: Schema.Types.ObjectId, ref: 'Brand' },
    vendor: { type: Schema.Types.ObjectId, ref: 'Vendor', required: true },
    basePrice: { type: Number, required: true },
    comparePrice: { type: Number },
    variants: [variantSchema],
    stock: { type: Number, default: 0 },
    lowStockThreshold: { type: Number, default: 5 },
    sku: { type: String, required: true, unique: true },
    tags: [{ type: String }],
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isPopular: { type: Boolean, default: false },
    isTopRated: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isDealOfDay: { type: Boolean, default: false },
    isFlashSale: { type: Boolean, default: false },
    flashSaleEndsAt: { type: Date },
    discountPercent: { type: Number },
    isActive: { type: Boolean, default: true },
    seoTitle: { type: String },
    seoDescription: { type: String },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ category: 1, brand: 1, basePrice: 1, rating: 1 });

export const Product = mongoose.model<IProduct>('Product', productSchema);
