import { Router } from 'express';
import {
  getDashboardStats,
  getUsers,
  blockUser,
  deleteUser,
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} from '../controllers/adminController';
import { getAllVendors, approveVendor, processWithdrawal } from '../controllers/vendorController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.put('/users/:id/block', blockUser);
router.delete('/users/:id', deleteUser);
router.get('/coupons', getCoupons);
router.post('/coupons', createCoupon);
router.put('/coupons/:id', updateCoupon);
router.delete('/coupons/:id', deleteCoupon);
router.get('/vendors', getAllVendors);
router.put('/vendors/:id/approve', approveVendor);
router.post('/withdrawals/process', processWithdrawal);

export default router;
