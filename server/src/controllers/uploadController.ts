import fs from 'fs';
import path from 'path';
import { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth';
import { uploadToCloudinary } from '../services/cloudinaryService';
import { AppError } from '../utils/AppError';

const hasCloudinary = Boolean(process.env.CLOUDINARY_CLOUD_NAME);

const saveLocally = (buffer: Buffer, folder: string, originalName: string) => {
  const uploadsDir = path.join(__dirname, '../../uploads', folder);
  fs.mkdirSync(uploadsDir, { recursive: true });
  const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filename = `${Date.now()}-${safeName}`;
  fs.writeFileSync(path.join(uploadsDir, filename), buffer);
  return { url: `/uploads/${folder}/${filename}`, publicId: filename };
};

export const uploadImage = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.file) throw new AppError('No file uploaded', 400);
  const folder = (req.body.folder as string) || 'general';

  if (hasCloudinary) {
    const result = await uploadToCloudinary(req.file.buffer, folder);
    res.json({ success: true, data: result });
    return;
  }

  const result = saveLocally(req.file.buffer, folder, req.file.originalname);
  res.json({ success: true, data: result });
});

export const uploadMultiple = asyncHandler(async (req: AuthRequest, res: Response) => {
  const files = req.files as Express.Multer.File[];
  if (!files?.length) throw new AppError('No files uploaded', 400);
  const folder = (req.body.folder as string) || 'general';

  if (hasCloudinary) {
    const results = await Promise.all(files.map((f) => uploadToCloudinary(f.buffer, folder)));
    res.json({ success: true, data: results });
    return;
  }

  const results = files.map((f) => saveLocally(f.buffer, folder, f.originalname));
  res.json({ success: true, data: results });
});
