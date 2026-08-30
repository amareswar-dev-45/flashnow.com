import { Router } from 'express';
import { verifyPayment } from '../controllers/paymentController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router();

router.post('/verify', protect, verifyPayment);

export default router;
