import { Router } from 'express';
import {
  getCMS,
  updateCMS,
  updateHomepageSections,
  getBanners,
  getManageBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  getSitemap,
  getFAQs,
} from '../controllers/cmsController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.get('/', getCMS);
router.get('/banners', getBanners);
router.get('/banners/manage', protect, authorize('admin', 'vendor'), getManageBanners);
router.get('/faqs', getFAQs);
router.get('/sitemap.xml', getSitemap);
router.put('/', protect, authorize('admin', 'vendor'), updateCMS);
router.put('/sections', protect, authorize('admin', 'vendor'), updateHomepageSections);
router.post('/banners', protect, authorize('admin', 'vendor'), createBanner);
router.put('/banners/:id', protect, authorize('admin', 'vendor'), updateBanner);
router.delete('/banners/:id', protect, authorize('admin', 'vendor'), deleteBanner);

export default router;
