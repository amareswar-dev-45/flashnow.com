import { Router } from 'express';
import {
  getVendors,
  getVendorById,
  createVendor,
  updateVendor,
  deleteVendor,
} from '../controllers/vendorController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { requireAdmin } from '../middlewares/adminMiddleware.js';

const router = Router();

router.get('/', protect, requireAdmin, getVendors);
router.get('/:id', protect, requireAdmin, getVendorById);
router.post('/', protect, requireAdmin, createVendor);
router.patch('/:id', protect, requireAdmin, updateVendor);
router.delete('/:id', protect, requireAdmin, deleteVendor);

export default router;
