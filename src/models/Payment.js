import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    provider: { type: String, enum: ['RAZORPAY', 'COD'], default: 'COD' },
    providerOrderId: { type: String, default: '' },
    providerPaymentId: { type: String, default: '' },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    status: {
      type: String,
      enum: ['CREATED', 'PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'],
      default: 'CREATED',
    },
    method: { type: String, default: 'COD' },
    signatureVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Payment = mongoose.model('Payment', paymentSchema);
