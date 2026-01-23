import mongoose, { Schema, Document, Model } from 'mongoose';

export interface INotification extends Document {
  userId: mongoose.Schema.Types.ObjectId;
  type: string;
  title?: string;
  message?: string;
  relatedGroup?: mongoose.Schema.Types.ObjectId;
  relatedExpense?: mongoose.Schema.Types.ObjectId;
  isRead: boolean;
  createdAt: Date;
}

const NotificationSchema: Schema = new Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true },
  title: { type: String },
  message: { type: String },
  relatedGroup: { type: mongoose.Schema.Types.ObjectId, ref: 'Group' },
  relatedExpense: { type: mongoose.Schema.Types.ObjectId, ref: 'Expense' },
  isRead: { type: Boolean, default: false },
}, { timestamps: true });

const Notification: Model<INotification> = mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema);

export default Notification;
