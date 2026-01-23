import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IExpense extends Document {
  groupId: mongoose.Schema.Types.ObjectId;
  title: string;
  description?: string;
  amount: number;
  currency?: string;
  date: Date;
  category?: string;
  paidBy: mongoose.Schema.Types.ObjectId;
  participants: {
    userId: mongoose.Schema.Types.ObjectId;
    share: number;
    shareType: 'equal' | 'amount' | 'percentage';
    settled: boolean;
  }[];
  receipt?: string;
  notes?: string;
  createdBy: mongoose.Schema.Types.ObjectId;
  editHistory?: {
    editedBy: mongoose.Schema.Types.ObjectId;
    editedAt: Date;
    changes: any;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const ExpenseSchema: Schema = new Schema({
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
  title: { type: String, required: true },
  description: { type: String },
  amount: { type: Number, required: true },
  currency: { type: String },
  date: { type: Date, default: Date.now },
  category: { type: String },
  paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  participants: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    share: { type: Number },
    shareType: { type: String, enum: ['equal', 'amount', 'percentage'], default: 'equal' },
    settled: { type: Boolean, default: false }
  }],
  receipt: { type: String },
  notes: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  editHistory: [{
    editedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    editedAt: { type: Date, default: Date.now },
    changes: { type: Object }
  }]
}, { timestamps: true });

const Expense: Model<IExpense> = mongoose.models.Expense || mongoose.model<IExpense>('Expense', ExpenseSchema);

export default Expense;
