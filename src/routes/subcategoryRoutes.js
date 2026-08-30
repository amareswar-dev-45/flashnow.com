import { Router } from 'express';
import {
  getSubcategories,
  getSubcategoryById,
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
} from '../controllers/subcategoryController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { requireAdmin } from '../middlewares/adminMiddleware.js';

const router = Router();

router.get('/', getSubcategories);
router.get('/:id', getSubcategoryById);

router.post('/', protect, requireAdmin, createSubcategory);
router.patch('/:id', protect, requireAdmin, updateSubcategory);
router.delete('/:id', protect, requireAdmin, deleteSubcategory);

export default router;
