import { Router } from 'express';
import {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  bulkUploadProducts,
  getRelatedProducts,
} from '../controllers/productController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.get('/', getProducts);
router.get('/related/:id', getRelatedProducts);
router.get('/slug/:slug', getProductBySlug);
router.post('/', protect, authorize('admin', 'vendor'), createProduct);
router.post('/bulk', protect, authorize('admin', 'vendor'), bulkUploadProducts);
router.put('/:id', protect, authorize('admin', 'vendor'), updateProduct);
router.delete('/:id', protect, authorize('admin', 'vendor'), deleteProduct);

export default router;
