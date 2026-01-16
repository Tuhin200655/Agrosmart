import mongoose from 'mongoose';

const ExpenseSchema = new mongoose.Schema({
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group',
    required: true,
  },
  title: {
    type: String,
    required: [true, 'Please provide an expense title'],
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
  },
  category: {
    type: String,
    enum: ['food', 'accommodation', 'transportation', 'entertainment', 'other'],
    default: 'other',
  },
  paidBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  participants: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    share: Number,
    shareType: {
      type: String,
      enum: ['equal', 'amount', 'percentage'],
      default: 'equal',
    },
    settled: {
      type: Boolean,
      default: false,
    },
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Expense || mongoose.model('Expense', ExpenseSchema);
