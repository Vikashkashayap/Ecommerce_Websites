import { Router } from 'express';
import {
  getProductReviews,
  createReview,
  getAllReviews,
  approveReview,
  deleteReview,
  getMyReviews,
} from '../controllers/reviewController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.get('/product/:productId', getProductReviews);
router.get('/my', protect, getMyReviews);
router.get('/', protect, authorize('admin', 'vendor'), getAllReviews);
router.post('/', protect, createReview);
router.put('/:id/approve', protect, authorize('admin', 'vendor'), approveReview);
router.delete('/:id', protect, authorize('admin', 'vendor'), deleteReview);

export default router;
