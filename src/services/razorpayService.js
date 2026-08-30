import { razorpayInstance } from '../config/razorpay.js';
import crypto from 'crypto';

export const createRazorpayOrder = async (amountInINR, receiptId) => {
  const options = {
    amount: Math.round(amountInINR * 100), // convert to paise
    currency: 'INR',
    receipt: receiptId,
  };
  return await razorpayInstance.orders.create(options);
};

export const verifyRazorpaySignature = (orderId, paymentId, signature) => {
  const secret = process.env.RAZORPAY_KEY_SECRET || 'OAHnvQrS2Dr943KzV4692XvD';
  const generatedSignature = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  return generatedSignature === signature;
};
