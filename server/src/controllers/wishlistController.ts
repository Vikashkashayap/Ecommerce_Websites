import { Response } from 'express';
import { Wishlist } from '../models/Wishlist';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth';

export const getWishlist = asyncHandler(async (req: AuthRequest, res: Response) => {
  let wishlist = await Wishlist.findOne({ user: req.user!._id }).populate('products');
  if (!wishlist) wishlist = await Wishlist.create({ user: req.user!._id, products: [] });
  res.json({ success: true, data: wishlist });
});

export const toggleWishlist = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { productId } = req.body;
  let wishlist = await Wishlist.findOne({ user: req.user!._id });
  if (!wishlist) wishlist = await Wishlist.create({ user: req.user!._id, products: [] });

  const index = wishlist.products.findIndex((p) => p.toString() === productId);
  if (index > -1) {
    wishlist.products.splice(index, 1);
  } else {
    wishlist.products.push(productId);
  }

  await wishlist.save();
  await wishlist.populate('products');
  res.json({ success: true, data: wishlist });
});

export const removeFromWishlist = asyncHandler(async (req: AuthRequest, res: Response) => {
  const wishlist = await Wishlist.findOne({ user: req.user!._id });
  if (!wishlist) throw new AppError('Wishlist not found', 404);
  wishlist.products = wishlist.products.filter((p) => p.toString() !== req.params.productId);
  await wishlist.save();
  res.json({ success: true, data: wishlist });
});
