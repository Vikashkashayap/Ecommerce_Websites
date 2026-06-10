import { Router } from 'express';
import { uploadImage, uploadMultiple } from '../controllers/uploadController';
import { protect, authorize } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.post('/image', protect, authorize('admin', 'vendor'), upload.single('image'), uploadImage);
router.post('/images', protect, authorize('admin', 'vendor'), upload.array('images', 10), uploadMultiple);

export default router;
