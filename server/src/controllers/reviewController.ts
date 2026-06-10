import { Response } from 'express';
import { Review } from '../models/Review';
import { Product } from '../models/Product';
import { Vendor } from '../models/Vendor';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth';

const getVendorProductIds = async (userId: string | { toString(): string }) => {
  const vendor = await Vendor.findOne({ user: userId.toString() });
  if (!vendor) throw new AppError('Vendor profile not found', 404);
  const products = await Product.find({ vendor: vendor._id }).select('_id');
  return products.map((p) => p._id);
};

const assertVendorOwnsReview = async (reviewId: string, userId: string | { toString(): string }) => {
  const review = await Review.findById(reviewId);
  if (!review) throw new AppError('Review not found', 404);
  const productIds = await getVendorProductIds(userId);
  if (!productIds.some((id) => id.equals(review.product))) {
    throw new AppError('Not authorized for this review', 403);
  }
  return review;
};

export const getProductReviews = asyncHandler(async (req: AuthRequest, res: Response) => {
  const reviews = await Review.find({ product: req.params.productId, isApproved: true })
    .populate('user', 'name avatar')
    .sort('-createdAt');
  res.json({ success: true, data: reviews });
});

export const createReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { productId, rating, title, comment, images } = req.body;
  const existing = await Review.findOne({ user: req.user!._id, product: productId });
  if (existing) throw new AppError('Already reviewed this product', 400);

  const review = await Review.create({
    user: req.user!._id,
    product: productId,
    rating,
    title,
    comment,
    images,
  });

  const reviews = await Review.find({ product: productId, isApproved: true });
  const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  await Product.findByIdAndUpdate(productId, { rating: avgRating, numReviews: reviews.length });

  res.status(201).json({ success: true, data: review });
});

export const getAllReviews = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { approved } = req.query;
  const filter: Record<string, unknown> = {};
  if (approved !== undefined) filter.isApproved = approved === 'true';

  if (req.user!.role === 'vendor') {
    const productIds = await getVendorProductIds(req.user!._id);
    filter.product = { $in: productIds };
  }

  const reviews = await Review.find(filter)
    .populate('user', 'name email')
    .populate('product', 'name images')
    .sort('-createdAt');
  res.json({ success: true, data: reviews });
});

export const approveReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const reviewId = String(req.params.id);
  if (req.user!.role === 'vendor') await assertVendorOwnsReview(reviewId, req.user!._id);
  const review = await Review.findByIdAndUpdate(reviewId, { isApproved: true }, { new: true });
  if (!review) throw new AppError('Review not found', 404);

  const reviews = await Review.find({ product: review.product, isApproved: true });
  const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  await Product.findByIdAndUpdate(review.product, { rating: avgRating, numReviews: reviews.length });

  res.json({ success: true, data: review });
});

export const deleteReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const reviewId = String(req.params.id);
  if (req.user!.role === 'vendor') await assertVendorOwnsReview(reviewId, req.user!._id);
  const review = await Review.findByIdAndDelete(reviewId);
  if (!review) throw new AppError('Review not found', 404);
  res.json({ success: true, message: 'Review deleted' });
});

export const getMyReviews = asyncHandler(async (req: AuthRequest, res: Response) => {
  const reviews = await Review.find({ user: req.user!._id }).populate('product', 'name images slug');
  res.json({ success: true, data: reviews });
});
