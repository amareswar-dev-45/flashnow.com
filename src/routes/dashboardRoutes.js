import { Router } from 'express';
import { getAdminDashboardData, getAdminAnalyticsData } from '../controllers/dashboardController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { requireAdmin } from '../middlewares/adminMiddleware.js';

const router = Router();

router.use(protect, requireAdmin);

router.get('/dashboard', getAdminDashboardData);
router.get('/analytics', getAdminAnalyticsData);

export default router;
