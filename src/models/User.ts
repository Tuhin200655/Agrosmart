import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password?: string;
  name: string;
  profilePicture?: string;
  phoneNumber?: string;
  paymentMethods?: {
    venmo?: string;
    paypal?: string;
    zelle?: string;
  };
  notificationPreferences?: {
    email: boolean;
    inApp: boolean;
  };
  isVerified?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String }, // Optional for now if we add social login later, but required for email auth
  name: { type: String, required: true },
  profilePicture: { type: String },
  phoneNumber: { type: String },
  paymentMethods: {
    venmo: { type: String },
    paypal: { type: String },
    zelle: { type: String },
  },
  notificationPreferences: {
    email: { type: Boolean, default: true },
    inApp: { type: Boolean, default: true },
  },
  isVerified: { type: Boolean, default: false },
}, { timestamps: true });

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
export default User;
