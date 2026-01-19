import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IGroup extends Document {
  name: string;
  description?: string;
  image?: string;
  currency: string;
  createdBy: mongoose.Types.ObjectId;
  members: {
    userId?: mongoose.Types.ObjectId;
    name?: string; // For simplified members (non-registered)
    email?: string; // For simplified members
    role: 'admin' | 'member';
    joinedAt: Date;
    isSimplified: boolean;
  }[];
  inviteCode?: string;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const GroupSchema: Schema = new Schema({
  name: { type: String, required: true },
  description: { type: String },
  image: { type: String },
  currency: { type: String, default: 'USD' },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    name: { type: String }, // For non-registered users
    email: { type: String }, // For non-registered users
    role: { type: String, enum: ['admin', 'member'], default: 'member' },
    joinedAt: { type: Date, default: Date.now },
    isSimplified: { type: Boolean, default: false },
  }],
  inviteCode: { type: String, unique: true },
  isArchived: { type: Boolean, default: false },
}, { timestamps: true });

const Group: Model<IGroup> = mongoose.models.Group || mongoose.model<IGroup>('Group', GroupSchema);
export default Group;
