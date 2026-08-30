import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Address } from '../models/Address.js';
import { DeliveryPartner } from '../models/DeliveryPartner.js';
import { Payment } from '../models/Payment.js';
import { createRazorpayOrder } from '../services/razorpayService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';

// POST /api/orders
export const createOrder = asyncHandler(async (req, res) => {
  const { addressId, items, paymentMethod = 'COD' } = req.body;

  if (!addressId || !items || !Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'Address ID and item list are required', 'MISSING_ORDER_DATA');
  }

  const addressObj = await Address.findOne({ _id: addressId, user: req.user._id });
  if (!addressObj) throw new ApiError(404, 'Delivery address not found', 'ADDRESS_NOT_FOUND');

  // Server side validation of items & price calculation per PRD section 18
  let subtotal = 0;
  let totalGst = 0;
  let totalDiscount = 0;
  const itemSnapshots = [];

  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product || !product.isActive) {
      throw new ApiError(400, `Product "${item.name || item.productId}" is currently unavailable`, 'PRODUCT_UNAVAILABLE');
    }

    if (product.stock < item.quantity) {
      throw new ApiError(400, `Insufficient stock for product "${product.name}". Available: ${product.stock}`, 'INSUFFICIENT_STOCK');
    }

    const price = product.sellingPrice;
    const itemTotal = price * item.quantity;
    const gstAmount = (itemTotal * (product.gstPercentage || 5)) / 100;
    const itemDiscount = ((product.mrp - product.sellingPrice) * item.quantity);

    subtotal += itemTotal;
    totalGst += gstAmount;
    totalDiscount += Math.max(0, itemDiscount);

    // Reserve stock
    product.stock -= item.quantity;
    await product.save();

    itemSnapshots.push({
      product: product._id,
      name: product.name,
      price: product.sellingPrice,
      gst: product.gstPercentage || 5,
      quantity: item.quantity,
      total: itemTotal,
    });
  }

  const deliveryFee = subtotal > 500 ? 0 : 25;
  const totalAmount = subtotal + totalGst + deliveryFee;
  const generatedOrderId = `ORD-${Math.floor(10000 + Math.random() * 90000)}`;

  let razorpayOrderId = '';
  if (paymentMethod === 'RAZORPAY' || paymentMethod === 'UPI' || paymentMethod === 'CARD') {
    try {
      const razorpayOrder = await createRazorpayOrder(totalAmount, generatedOrderId);
      razorpayOrderId = razorpayOrder.id;
    } catch (err) {
      console.warn('[Razorpay API Warning] Test Order creation fallback:', err.message);
      razorpayOrderId = `order_${generatedOrderId}_test`;
    }
  }

  const order = await Order.create({
    orderId: generatedOrderId,
    user: req.user._id,
    items: itemSnapshots,
    addressSnapshot: {
      fullName: addressObj.fullName,
      phone: addressObj.phone,
      line1: addressObj.line1,
      line2: addressObj.line2,
      city: addressObj.city,
      state: addressObj.state,
      pincode: addressObj.pincode,
    },
    subtotal,
    discount: totalDiscount,
    gst: totalGst,
    deliveryFee,
    totalAmount,
    paymentMethod,
    paymentStatus: paymentMethod === 'COD' ? 'PENDING' : 'PENDING',
    orderStatus: 'PLACED',
    razorpayOrderId,
  });

  await Payment.create({
    order: order._id,
    provider: paymentMethod === 'COD' ? 'COD' : 'RAZORPAY',
    providerOrderId: razorpayOrderId,
    amount: totalAmount,
    status: 'CREATED',
    method: paymentMethod,
  });

  new ApiResponse(201, order, 'Order placed successfully').send(res);
});

// GET /api/orders (Customer)
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate('deliveryPartner', 'name phone vehicleNumber')
    .sort({ createdAt: -1 });

  new ApiResponse(200, orders, 'Customer orders').send(res);
});

// GET /api/orders/:orderId
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    $or: [{ _id: req.params.orderId }, { orderId: req.params.orderId }],
  }).populate('deliveryPartner');

  if (!order) throw new ApiError(404, 'Order not found', 'ORDER_NOT_FOUND');
  new ApiResponse(200, order, 'Order details').send(res);
});

// GET /api/admin/orders (Admin)
export const getAllOrdersAdmin = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const query = {};

  if (status) query.orderStatus = status;
  if (search) {
    query.$or = [
      { orderId: { $regex: search, $options: 'i' } },
      { 'addressSnapshot.fullName': { $regex: search, $options: 'i' } },
      { 'addressSnapshot.phone': { $regex: search, $options: 'i' } },
    ];
  }

  const orders = await Order.find(query)
    .populate('user', 'name email phone')
    .populate('deliveryPartner', 'name phone status')
    .sort({ createdAt: -1 });

  new ApiResponse(200, orders, 'All orders retrieved').send(res);
});

// PATCH /api/admin/orders/:id/status
export const updateOrderStatusAdmin = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const validTransitions = {
    PLACED: ['CONFIRMED', 'CANCELLED'],
    CONFIRMED: ['PACKING', 'CANCELLED'],
    PACKING: ['OUT_FOR_DELIVERY', 'CANCELLED'],
    OUT_FOR_DELIVERY: ['DELIVERED', 'CANCELLED'],
    DELIVERED: [],
    CANCELLED: [],
  };

  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found', 'ORDER_NOT_FOUND');

  const allowedNext = validTransitions[order.orderStatus] || [];
  if (!allowedNext.includes(status)) {
    throw new ApiError(
      400,
      `Invalid state transition: Cannot change status from ${order.orderStatus} to ${status}`,
      'INVALID_STATUS_TRANSITION'
    );
  }

  order.orderStatus = status;
  await order.save();

  new ApiResponse(200, order, `Order status updated to ${status}`).send(res);
});

// PATCH /api/admin/orders/:id/delivery-partner
export const assignDeliveryPartnerAdmin = asyncHandler(async (req, res) => {
  const { deliveryPartnerId } = req.body;
  if (!deliveryPartnerId) throw new ApiError(400, 'Delivery partner ID required', 'MISSING_PARTNER_ID');

  const partner = await DeliveryPartner.findById(deliveryPartnerId);
  if (!partner) throw new ApiError(404, 'Delivery partner not found', 'PARTNER_NOT_FOUND');

  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found', 'ORDER_NOT_FOUND');

  order.deliveryPartner = partner._id;
  await order.save();

  partner.status = 'BUSY';
  partner.currentOrderCount += 1;
  await partner.save();

  new ApiResponse(200, order, `Delivery partner ${partner.name} assigned to order`).send(res);
});
