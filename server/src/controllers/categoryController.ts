import { Response } from 'express';
import { Category } from '../models/Category';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth';

const slugify = (text: string) => text.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

export const getCategories = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { nested } = req.query;
  const categories = await Category.find({ isActive: true }).sort('order');

  if (nested === 'true') {
    const buildTree = (parentId: string | null = null): Record<string, unknown>[] =>
      categories
        .filter((c) => (c.parent?.toString() || null) === parentId)
        .map((c) => ({ ...c.toObject(), children: buildTree(c._id.toString()) }));
    return res.json({ success: true, data: buildTree() });
  }

  res.json({ success: true, data: categories });
});

export const createCategory = asyncHandler(async (req: AuthRequest, res: Response) => {
  const slug = slugify(req.body.name);
  const category = await Category.create({ ...req.body, slug });
  res.status(201).json({ success: true, data: category });
});

export const updateCategory = asyncHandler(async (req: AuthRequest, res: Response) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!category) throw new AppError('Category not found', 404);
  res.json({ success: true, data: category });
});

export const deleteCategory = asyncHandler(async (req: AuthRequest, res: Response) => {
  const category = await Category.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!category) throw new AppError('Category not found', 404);
  res.json({ success: true, message: 'Category deleted' });
});
