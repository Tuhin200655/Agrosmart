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
    email?: boolean;
    inApp?: boolean;
  };
  isVerified?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema<IUser> = new Schema(
  {
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
    },
    profilePicture: {
      type: String,
    },
    phoneNumber: {
      type: String,
    },
    paymentMethods: {
      venmo: { type: String },
      paypal: { type: String },
      zelle: { type: String },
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

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
