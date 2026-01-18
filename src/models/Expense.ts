import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IExpense extends Document {
  groupId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  amount: number;
  currency?: string;
  date: Date;
  category?: string;
  paidBy: mongoose.Types.ObjectId;
  participants: {
    userId: mongoose.Types.ObjectId;
    share?: number;
    shareType?: 'equal' | 'amount' | 'percentage';
    settled?: boolean;
  }[];
  receipt?: string;
  notes?: string;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  editHistory?: {
    editedBy: mongoose.Types.ObjectId;
    editedAt: Date;
    changes: any;
  }[];
}

const ExpenseSchema: Schema = new Schema(
  {
    groupId: { type: Schema.Types.ObjectId, ref: 'Group', required: true },
    title: { type: String, required: true },
    description: { type: String },
    amount: { type: Number, required: true },
    currency: { type: String },
    date: { type: Date, required: true, default: Date.now },
    category: { type: String },
    paidBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    participants: [
      {
        userId: { type: Schema.Types.ObjectId, ref: 'User' },
        share: { type: Number },
        shareType: { type: String, enum: ['equal', 'amount', 'percentage'], default: 'equal' },
        settled: { type: Boolean, default: false },
      },
    ],
    receipt: { type: String },
    notes: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    editHistory: [
      {
        editedBy: { type: Schema.Types.ObjectId, ref: 'User' },
        editedAt: { type: Date },
        changes: { type: Object },
      },
    ],
  },
  { timestamps: true }
);

const Expense: Model<IExpense> = mongoose.models.Expense || mongoose.model<IExpense>('Expense', ExpenseSchema);

export default Expense;
