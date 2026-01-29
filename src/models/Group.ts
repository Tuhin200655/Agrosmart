import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IGroupMember {
  userId?: mongoose.Types.ObjectId;
  name?: string; // For simplified/non-registered users
  email?: string; // For simplified/non-registered users
  role: 'admin' | 'member';
  joinedAt: Date;
  isSimplified: boolean;
}

export interface IGroup extends Document {
  name: string;
  description?: string;
  image?: string;
  currency: string;
  createdBy: mongoose.Types.ObjectId;
  members: IGroupMember[];
  inviteCode: string;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const GroupMemberSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
  },
  name: String, // Fallback for non-registered users
  email: String,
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
  },
});

const GroupSchema: Schema<IGroup> = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a group name'],
      trim: true,
      maxlength: [100, 'Name cannot be more than 100 characters'],
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot be more than 500 characters'],
    },
    image: String,
    currency: {
      type: String,
      default: 'USD',
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [GroupMemberSchema],
    inviteCode: {
      type: String,
      unique: true,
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

const Group: Model<IGroup> = mongoose.models.Group || mongoose.model<IGroup>('Group', GroupSchema);

export default Group;
