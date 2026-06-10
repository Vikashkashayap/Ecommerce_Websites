import { Router } from 'express';
import {
  getVendorDashboard,
  getVendorCustomers,
  getVendorProfile,
  updateVendorProfile,
  requestWithdrawal,
  getVendorBanners,
  createVendorBanner,
  updateVendorBanner,
  deleteVendorBanner,
} from '../controllers/vendorController';
import { getCoupons, createCoupon, updateCoupon, deleteCoupon } from '../controllers/adminController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.use(protect, authorize('vendor'));

router.get('/dashboard', getVendorDashboard);
router.get('/customers', getVendorCustomers);
router.get('/coupons', getCoupons);
router.post('/coupons', createCoupon);
router.put('/coupons/:id', updateCoupon);
router.delete('/coupons/:id', deleteCoupon);
router.get('/banners', getVendorBanners);
router.post('/banners', createVendorBanner);
router.put('/banners/:id', updateVendorBanner);
router.delete('/banners/:id', deleteVendorBanner);
router.get('/profile', getVendorProfile);
router.put('/profile', updateVendorProfile);
router.post('/withdraw', requestWithdrawal);

export default router;
