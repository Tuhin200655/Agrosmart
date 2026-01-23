import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IGroup extends Document {
  name: string;
  description?: string;
  image?: string;
  currency: string;
  createdBy: mongoose.Schema.Types.ObjectId;
  members: {
    userId: mongoose.Schema.Types.ObjectId;
    role: 'admin' | 'member';
    joinedAt: Date;
    isSimplified?: boolean;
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
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['admin', 'member'], default: 'member' },
    joinedAt: { type: Date, default: Date.now },
    isSimplified: { type: Boolean, default: false }
  }],
  inviteCode: { type: String, unique: true, sparse: true },
  isArchived: { type: Boolean, default: false },
}, { timestamps: true });

const Group: Model<IGroup> = mongoose.models.Group || mongoose.model<IGroup>('Group', GroupSchema);

export default Group;
