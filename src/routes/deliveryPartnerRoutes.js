import { Router } from 'express';
import {
  getDeliveryPartners,
  getDeliveryPartnerById,
  createDeliveryPartner,
  updateDeliveryPartner,
  deleteDeliveryPartner,
} from '../controllers/deliveryPartnerController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { requireAdmin } from '../middlewares/adminMiddleware.js';

const router = Router();

router.use(protect, requireAdmin);

router.get('/', getDeliveryPartners);
router.get('/:id', getDeliveryPartnerById);
router.post('/', createDeliveryPartner);
router.patch('/:id', updateDeliveryPartner);
router.delete('/:id', deleteDeliveryPartner);

export default router;
