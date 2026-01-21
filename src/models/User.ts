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
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: [true, 'Please provide an email address'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
    },
    name: {
      type: String,
      required: [true, 'Please provide a name'],
    },
    profilePicture: {
      type: String,
      default: '',
    },
    phoneNumber: {
      type: String,
      default: '',
    },
    paymentMethods: {
      venmo: { type: String, default: '' },
      paypal: { type: String, default: '' },
      zelle: { type: String, default: '' },
    },
    notificationPreferences: {
      email: { type: Boolean, default: true },
      inApp: { type: Boolean, default: true },
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent model overwrite in hot reload
const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
