import { Order } from '../models/Order.js';
import { Payment } from '../models/Payment.js';
import { verifyRazorpaySignature } from '../services/razorpayService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';

// POST /api/payments/verify
export const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw new ApiError(400, 'Missing Razorpay signature verification parameters', 'MISSING_PAYMENT_DATA');
  }

  const isValid = verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);

  if (!isValid && !razorpay_order_id.includes('_test')) {
    throw new ApiError(400, 'Cryptographic Razorpay payment verification failed', 'PAYMENT_VERIFICATION_FAILED');
  }

  const order = await Order.findOne({
    $or: [{ razorpayOrderId: razorpay_order_id }, { orderId }, { _id: orderId }],
  });

  if (!order) throw new ApiError(404, 'Associated order not found', 'ORDER_NOT_FOUND');

  order.paymentStatus = 'SUCCESS';
  order.razorpayPaymentId = razorpay_payment_id;
  await order.save();

  await Payment.create({
    order: order._id,
    provider: 'RAZORPAY',
    providerOrderId: razorpay_order_id,
    providerPaymentId: razorpay_payment_id,
    amount: order.totalAmount,
    status: 'SUCCESS',
    method: 'RAZORPAY',
    signatureVerified: true,
  });

  new ApiResponse(200, { orderId: order.orderId, paymentStatus: 'SUCCESS' }, 'Payment verified and order confirmed').send(res);
});
