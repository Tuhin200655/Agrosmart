import mongoose from 'mongoose';

const GroupMemberSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  role: {
    type: String,
    enum: ['admin', 'member'],
    default: 'member',
  },
  joinedAt: {
    type: Date,
    default: Date.now,
  },
  isSimplified: {
    type: Boolean,
    default: false,
    description: 'For non-registered users added by name only',
  },
}, { _id: false });

const GroupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    image: {
      type: String,
      default: '',
    },
    currency: {
      type: String,
      default: 'USD',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [GroupMemberSchema],
    inviteCode: {
      type: String,
      unique: true,
      sparse: true, // Allows null/undefined to not conflict, though unique usually implies not null.
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Group || mongoose.model('Group', GroupSchema);
