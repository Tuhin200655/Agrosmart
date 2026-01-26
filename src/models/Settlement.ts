import mongoose, { Schema, Document } from 'mongoose';

export interface ISettlement extends Document {
  groupId: mongoose.Types.ObjectId;
  from: mongoose.Types.ObjectId;
  to: mongoose.Types.ObjectId;
  amount: number;
  currency?: string;
  settledAt?: Date;
  method?: string;
  notes?: string;
}

const SettlementSchema: Schema = new Schema({
  groupId: { type: Schema.Types.ObjectId, ref: 'Group', required: true },
  from: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  to: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  currency: { type: String },
  settledAt: { type: Date },
  method: { type: String },
  notes: { type: String }
}, {
  timestamps: true
});

export default mongoose.models.Settlement || mongoose.model<ISettlement>('Settlement', SettlementSchema);
