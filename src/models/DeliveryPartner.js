import mongoose from 'mongoose';

const deliveryPartnerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true },
    vehicleNumber: { type: String, required: true },
    address: { type: String, default: '' },
    status: {
      type: String,
      enum: ['AVAILABLE', 'BUSY', 'OFFLINE', 'INACTIVE'],
      default: 'AVAILABLE',
    },
    currentOrderCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const DeliveryPartner = mongoose.model('DeliveryPartner', deliveryPartnerSchema);
