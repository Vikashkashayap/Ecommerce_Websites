import { Router } from 'express';
import {
  createOrder,
  verifyPayment,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  getInvoice,
} from '../controllers/orderController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.post('/', protect, createOrder);
router.post('/verify-payment', protect, verifyPayment);
router.get('/my', protect, getMyOrders);
router.get('/all', protect, authorize('admin', 'vendor'), getAllOrders);
router.get('/:id', protect, getOrderById);
router.get('/:id/invoice', protect, getInvoice);
router.put('/:id/status', protect, authorize('admin', 'vendor'), updateOrderStatus);

export default router;
