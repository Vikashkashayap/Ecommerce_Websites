import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ICartItem {
  product: Types.ObjectId;
  variantId?: string;
  quantity: number;
  price: number;
}

export interface ICart extends Document {
  user?: Types.ObjectId;
  sessionId?: string;
  items: ICartItem[];
  couponCode?: string;
  lastActivity: Date;
  recoveryEmailSent: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const cartSchema = new Schema<ICart>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    sessionId: { type: String },
    items: [
      {
        product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        variantId: String,
        quantity: { type: Number, default: 1 },
        price: Number,
      },
    ],
    couponCode: { type: String },
    lastActivity: { type: Date, default: Date.now },
    recoveryEmailSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Cart = mongoose.model<ICart>('Cart', cartSchema);
