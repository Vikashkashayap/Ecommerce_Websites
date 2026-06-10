import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IWithdrawalRequest {
  amount: number;
  status: 'pending' | 'approved' | 'rejected' | 'paid';
  bankDetails?: {
    accountName: string;
    accountNumber: string;
    ifsc: string;
    bankName: string;
  };
  requestedAt: Date;
  processedAt?: Date;
  note?: string;
}

export interface IWallet extends Document {
  vendor: Types.ObjectId;
  balance: number;
  totalEarnings: number;
  totalWithdrawn: number;
  pendingBalance: number;
  transactions: {
    type: 'credit' | 'debit';
    amount: number;
    description: string;
    orderId?: Types.ObjectId;
    date: Date;
  }[];
  withdrawalRequests: IWithdrawalRequest[];
  createdAt: Date;
  updatedAt: Date;
}

const walletSchema = new Schema<IWallet>(
  {
    vendor: { type: Schema.Types.ObjectId, ref: 'Vendor', required: true, unique: true },
    balance: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    totalWithdrawn: { type: Number, default: 0 },
    pendingBalance: { type: Number, default: 0 },
    transactions: [
      {
        type: { type: String, enum: ['credit', 'debit'] },
        amount: Number,
        description: String,
        orderId: { type: Schema.Types.ObjectId, ref: 'Order' },
        date: { type: Date, default: Date.now },
      },
    ],
    withdrawalRequests: [
      {
        amount: Number,
        status: {
          type: String,
          enum: ['pending', 'approved', 'rejected', 'paid'],
          default: 'pending',
        },
        bankDetails: {
          accountName: String,
          accountNumber: String,
          ifsc: String,
          bankName: String,
        },
        requestedAt: { type: Date, default: Date.now },
        processedAt: Date,
        note: String,
      },
    ],
  },
  { timestamps: true }
);

export const Wallet = mongoose.model<IWallet>('Wallet', walletSchema);
