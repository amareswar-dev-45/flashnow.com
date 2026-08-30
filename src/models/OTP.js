import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    otpHash: { type: String, required: true },
    purpose: { type: String, enum: ['REGISTER', 'LOGIN', 'PASSWORD_RESET'], default: 'REGISTER' },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
    attempts: { type: Number, default: 0, max: 5 },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const OTP = mongoose.model('OTP', otpSchema);
