import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISettlement extends Document {
  groupId: mongoose.Schema.Types.ObjectId;
  from: mongoose.Schema.Types.ObjectId;
  to: mongoose.Schema.Types.ObjectId;
  amount: number;
  currency?: string;
  settledAt?: Date;
  method?: string;
  notes?: string;
  createdAt: Date;
}

const SettlementSchema: Schema = new Schema({
  groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
  from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  currency: { type: String },
  settledAt: { type: Date },
  method: { type: String },
  notes: { type: String },
}, { timestamps: true });

const Settlement: Model<ISettlement> = mongoose.models.Settlement || mongoose.model<ISettlement>('Settlement', SettlementSchema);

export default Settlement;
