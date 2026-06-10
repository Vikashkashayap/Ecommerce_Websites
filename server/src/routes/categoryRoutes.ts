import { Router } from 'express';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.get('/', getCategories);
router.post('/', protect, authorize('admin', 'vendor'), createCategory);
router.put('/:id', protect, authorize('admin', 'vendor'), updateCategory);
router.delete('/:id', protect, authorize('admin', 'vendor'), deleteCategory);

export default router;
