import { Router } from 'express';
import { uploadImage } from '../controllers/uploadController.js';
import { upload } from '../config/cloudinary.js';
import { protect } from '../middlewares/authMiddleware.js';
import { requireAdmin } from '../middlewares/adminMiddleware.js';

const router = Router();

router.post('/image', protect, requireAdmin, upload.single('image'), uploadImage);

export default router;
