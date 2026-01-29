import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IExpenseParticipant {
  userId: mongoose.Types.ObjectId;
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
  editHistory?: {
    editedBy: mongoose.Types.ObjectId;
    editedAt: Date;
    changes: any;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const ExpenseParticipantSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  share: {
    type: Number,
    required: true,
  },
  shareType: {
    type: String,
    enum: ['equal', 'amount', 'percentage'],
    default: 'equal',
  },
  settled: {
    type: Boolean,
    default: false,
  },
});

const ExpenseSchema: Schema<IExpense> = new Schema(
  {
    groupId: {
      type: Schema.Types.ObjectId,
      ref: 'Group',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Please provide an expense title'],
      trim: true,
    },
    description: String,
    amount: {
      type: Number,
      required: [true, 'Please provide an amount'],
    },
    currency: String,
    date: {
      type: Date,
      default: Date.now,
      required: true,
    },
    category: {
      type: String,
      default: 'Other',
    },
    paidBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    participants: [ExpenseParticipantSchema],
    receipt: String,
    notes: String,
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    editHistory: [
      {
        editedBy: { type: Schema.Types.ObjectId, ref: 'User' },
        editedAt: Date,
        changes: Schema.Types.Mixed,
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Expense: Model<IExpense> = mongoose.models.Expense || mongoose.model<IExpense>('Expense', ExpenseSchema);

export default Expense;
