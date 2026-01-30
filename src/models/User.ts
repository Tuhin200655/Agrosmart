import mongoose from 'mongoose';

const PaymentMethodsSchema = new mongoose.Schema({
  venmo: { type: String, default: '' },
  paypal: { type: String, default: '' },
  zelle: { type: String, default: '' },
}, { _id: false });

const NotificationPreferencesSchema = new mongoose.Schema({
  email: { type: Boolean, default: true },
  inApp: { type: Boolean, default: true },
}, { _id: false });

const UserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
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
      type: PaymentMethodsSchema,
      default: () => ({}),
    },
    notificationPreferences: {
      type: NotificationPreferencesSchema,
      default: () => ({}),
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

// Prevent overwrite on HMR
export default mongoose.models.User || mongoose.model('User', UserSchema);
