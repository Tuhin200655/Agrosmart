import mongoose, { Schema, Document, Model } from 'mongoose';

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  type: string;
  title?: string;
  message?: string;
  relatedGroup?: mongoose.Types.ObjectId;
  relatedExpense?: mongoose.Types.ObjectId;
  isRead: boolean;
  createdAt: Date;
}

const NotificationSchema: Schema<INotification> = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, required: true },
    title: { type: String },
    message: { type: String },
    relatedGroup: { type: Schema.Types.ObjectId, ref: 'Group' },
    relatedExpense: { type: Schema.Types.ObjectId, ref: 'Expense' },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Notification: Model<INotification> = mongoose.models.Notification || mongoose.model<INotification>('Notification', NotificationSchema);
export default Notification;
