import mongoose, { Schema, Document } from 'mongoose';

export interface IGroupMember {
  userId?: mongoose.Types.ObjectId;
  name?: string;
  email?: string;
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
    name: { type: String },
    email: { type: String },
    role: { type: String, enum: ['admin', 'member'], default: 'member' },
    joinedAt: { type: Date, default: Date.now },
    isSimplified: { type: Boolean, default: false }
  }],
  inviteCode: { type: String, unique: true, sparse: true },
  isArchived: { type: Boolean, default: false }
}, {
  timestamps: true,
});

export default mongoose.models.Group || mongoose.model<IGroup>('Group', GroupSchema);
