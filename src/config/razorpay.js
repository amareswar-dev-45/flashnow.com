import Razorpay from 'razorpay';
import dotenv from 'dotenv';
dotenv.config();

export const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_TVxe9chtOj206S',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'OAHnvQrS2Dr943KzV4692XvD',
});
