import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/apiError.js';
import { ApiResponse } from '../utils/apiResponse.js';

// GET /api/cart
export const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  // Calculate totals on backend
  let subtotal = 0;
  let gst = 0;

  const validItems = cart.items.map((item) => {
    if (!item.product) return null;
    const itemTotal = item.product.sellingPrice * item.quantity;
    const itemGst = (itemTotal * (item.product.gstPercentage || 5)) / 100;
    subtotal += itemTotal;
    gst += itemGst;

    return {
      product: item.product,
      quantity: item.quantity,
      itemTotal,
    };
  }).filter(Boolean);

  const deliveryFee = subtotal > 500 || subtotal === 0 ? 0 : 25;
  const grandTotal = subtotal + gst + deliveryFee;

  new ApiResponse(
    200,
    {
      items: validItems,
      subtotal,
      gst,
      deliveryFee,
      grandTotal,
    },
    'Cart retrieved'
  ).send(res);
});

// POST /api/cart/items
export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  if (!productId) throw new ApiError(400, 'Product ID required', 'MISSING_PRODUCT_ID');

  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new ApiError(404, 'Product not available', 'PRODUCT_UNAVAILABLE');

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  const itemIndex = cart.items.findIndex((item) => item.product.toString() === productId);
  if (itemIndex > -1) {
    cart.items[itemIndex].quantity += Number(quantity);
  } else {
    cart.items.push({ product: productId, quantity: Number(quantity) });
  }

  await cart.save();
  new ApiResponse(200, cart, 'Item added to cart').send(res);
});

// PATCH /api/cart/items/:productId
export const updateCartItemQuantity = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, 'Cart not found', 'CART_NOT_FOUND');

  const itemIndex = cart.items.findIndex((item) => item.product.toString() === productId);
  if (itemIndex === -1) throw new ApiError(404, 'Item not found in cart', 'ITEM_NOT_IN_CART');

  if (Number(quantity) <= 0) {
    cart.items.splice(itemIndex, 1);
  } else {
    cart.items[itemIndex].quantity = Number(quantity);
  }

  await cart.save();
  new ApiResponse(200, cart, 'Cart updated').send(res);
});

// DELETE /api/cart/items/:productId
export const removeCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  let cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = cart.items.filter((item) => item.product.toString() !== productId);
    await cart.save();
  }
  new ApiResponse(200, cart, 'Item removed from cart').send(res);
});

// DELETE /api/cart
export const clearCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = [];
    await cart.save();
  }
  new ApiResponse(200, null, 'Cart cleared').send(res);
});
