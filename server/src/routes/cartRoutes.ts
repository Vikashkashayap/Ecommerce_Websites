import { Router } from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  applyCoupon,
  recoverAbandonedCarts,
} from '../controllers/cartController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.get('/', protect, getCart);
router.post('/add', protect, addToCart);
router.put('/item/:itemId', protect, updateCartItem);
router.delete('/item/:itemId', protect, removeFromCart);
router.post('/coupon', protect, applyCoupon);
router.post('/recover-abandoned', protect, authorize('admin'), recoverAbandonedCarts);

export default router;
