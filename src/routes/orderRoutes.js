import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrdersAdmin,
  updateOrderStatusAdmin,
  assignDeliveryPartnerAdmin,
} from '../controllers/orderController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { requireAdmin } from '../middlewares/adminMiddleware.js';

const router = Router();

// Customer Order Routes
router.post('/', protect, createOrder);
router.get('/', protect, getMyOrders);
router.get('/:orderId', protect, getOrderById);

// Admin Order Routes per backend.prd section 22
router.get('/admin/all', protect, requireAdmin, getAllOrdersAdmin);
router.patch('/admin/:id/status', protect, requireAdmin, updateOrderStatusAdmin);
router.patch('/admin/:id/delivery-partner', protect, requireAdmin, assignDeliveryPartnerAdmin);

export default router;
