import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IExpenseParticipant {
  userId?: mongoose.Types.ObjectId;
  name?: string; // For simplified members
  share: number;
  shareType: 'equal' | 'amount' | 'percentage';
  settled: boolean;
}

export interface IExpense extends Document {
  groupId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  amount: number;
  currency?: string;
  date: Date;
  category: string;
  paidBy: mongoose.Types.ObjectId;
  participants: IExpenseParticipant[];
  receipt?: string;
  notes?: string;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ExpenseSchema: Schema<IExpense> = new Schema(
  {
    groupId: { type: Schema.Types.ObjectId, ref: 'Group', required: true },
    title: { type: String, required: true },
    description: { type: String },
    amount: { type: Number, required: true },
    currency: { type: String },
    date: { type: Date, default: Date.now },
    category: { type: String, default: 'Other' },
    paidBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    participants: [
      {
        userId: { type: Schema.Types.ObjectId, ref: 'User' },
        name: String,
        share: Number,
        shareType: { type: String, enum: ['equal', 'amount', 'percentage'], default: 'equal' },
        settled: { type: Boolean, default: false },
      },
    ],
    receipt: { type: String },
    notes: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

const Expense: Model<IExpense> = mongoose.models.Expense || mongoose.model<IExpense>('Expense', ExpenseSchema);
export default Expense;
