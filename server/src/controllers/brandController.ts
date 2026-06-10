import { Response } from 'express';
import { Brand } from '../models/Brand';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth';

const slugify = (text: string) => text.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

export const getBrands = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const brands = await Brand.find({ isActive: true });
  res.json({ success: true, data: brands });
});

export const createBrand = asyncHandler(async (req: AuthRequest, res: Response) => {
  const brand = await Brand.create({ ...req.body, slug: slugify(req.body.name) });
  res.status(201).json({ success: true, data: brand });
});

export const updateBrand = asyncHandler(async (req: AuthRequest, res: Response) => {
  const brand = await Brand.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!brand) throw new AppError('Brand not found', 404);
  res.json({ success: true, data: brand });
});

export const deleteBrand = asyncHandler(async (req: AuthRequest, res: Response) => {
  const brand = await Brand.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!brand) throw new AppError('Brand not found', 404);
  res.json({ success: true, message: 'Brand deleted' });
});
