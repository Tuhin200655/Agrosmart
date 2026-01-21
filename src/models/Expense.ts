import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IExpense extends Document {
  groupId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  amount: number;
  currency?: string;
  date: Date;
  category: string;
  paidBy: mongoose.Types.ObjectId;
  participants: {
    userId: mongoose.Types.ObjectId;
    share: number;
    shareType: 'equal' | 'amount' | 'percentage';
    settled: boolean;
  }[];
  receipt?: string;
  notes?: string;
  createdBy: mongoose.Types.ObjectId;
  editHistory: {
    editedBy: mongoose.Types.ObjectId;
    editedAt: Date;
    changes: any;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const ExpenseSchema = new Schema<IExpense>(
  {
    groupId: {
      type: Schema.Types.ObjectId,
      ref: 'Group',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Please provide an expense title'],
    },
    description: {
      type: String,
      default: '',
    },
    amount: {
      type: Number,
      required: [true, 'Please provide an amount'],
    },
    currency: {
      type: String,
      default: 'USD',
    },
    date: {
      type: Date,
      default: Date.now,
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
    participants: [
      {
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
      },
    ],
    receipt: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    editHistory: [
      {
        editedBy: {
          type: Schema.Types.ObjectId,
          ref: 'User',
        },
        editedAt: {
          type: Date,
          default: Date.now,
        },
        changes: {
          type: Object,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Expense: Model<IExpense> =
  mongoose.models.Expense || mongoose.model<IExpense>('Expense', ExpenseSchema);

export default Expense;
