import { Router } from 'express';
import { getBrands, createBrand, updateBrand, deleteBrand } from '../controllers/brandController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.get('/', getBrands);
router.post('/', protect, authorize('admin', 'vendor'), createBrand);
router.put('/:id', protect, authorize('admin', 'vendor'), updateBrand);
router.delete('/:id', protect, authorize('admin', 'vendor'), deleteBrand);

export default router;
