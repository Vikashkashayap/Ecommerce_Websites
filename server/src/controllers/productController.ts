import { Response } from 'express';
import { Product } from '../models/Product';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth';
import { Vendor } from '../models/Vendor';
import { sendLowStockAlert } from '../services/emailService';
import { User } from '../models/User';

const slugify = (text: string) =>
  text.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

export const getProducts = asyncHandler(async (req: AuthRequest, res: Response) => {
  const {
    page = 1,
    limit = 12,
    search,
    category,
    brand,
    minPrice,
    maxPrice,
    minRating,
    sort = '-createdAt',
    featured,
    popular,
    topRated,
    newArrival,
    dealOfDay,
    flashSale,
    vendor,
  } = req.query;

  const filter: Record<string, unknown> = { isActive: true };
  if (search) filter.$text = { $search: search as string };
  if (category) filter.category = category;
  if (brand) filter.brand = brand;
  if (vendor) filter.vendor = vendor;
  if (minPrice || maxPrice) {
    filter.basePrice = {};
    if (minPrice) (filter.basePrice as Record<string, number>).$gte = Number(minPrice);
    if (maxPrice) (filter.basePrice as Record<string, number>).$lte = Number(maxPrice);
  }
  if (minRating) filter.rating = { $gte: Number(minRating) };
  if (featured === 'true') filter.isFeatured = true;
  if (popular === 'true') filter.isPopular = true;
  if (topRated === 'true') filter.isTopRated = true;
  if (newArrival === 'true') filter.isNewArrival = true;
  if (dealOfDay === 'true') filter.isDealOfDay = true;
  if (flashSale === 'true') filter.isFlashSale = true;

  const skip = (Number(page) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .populate('brand', 'name slug')
      .populate('vendor', 'storeName storeSlug')
      .sort(sort as string)
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: products,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
  });
});

export const getProductBySlug = asyncHandler(async (req: AuthRequest, res: Response) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true })
    .populate('category', 'name slug')
    .populate('brand', 'name slug logo')
    .populate('vendor', 'storeName storeSlug logo rating');
  if (!product) throw new AppError('Product not found', 404);
  res.json({ success: true, data: product });
});

export const createProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  let vendorId = req.body.vendor;
  if (req.user!.role === 'vendor') {
    const vendor = await Vendor.findOne({ user: req.user!._id });
    if (!vendor) throw new AppError('Vendor profile not found', 404);
    vendorId = vendor._id;
  }

  const slug = slugify(req.body.name) + '-' + Date.now().toString(36);
  const product = await Product.create({ ...req.body, slug, vendor: vendorId });
  res.status(201).json({ success: true, data: product });
});

export const updateProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);

  if (req.user!.role === 'vendor') {
    const vendor = await Vendor.findOne({ user: req.user!._id });
    if (!vendor || product.vendor.toString() !== vendor._id.toString()) {
      throw new AppError('Not authorized', 403);
    }
  }

  Object.assign(product, req.body);
  await product.save();

  if (product.stock <= product.lowStockThreshold) {
    const admins = await User.find({ role: 'admin' });
    for (const admin of admins) {
      await sendLowStockAlert(admin.email, product.name, product.stock);
    }
  }

  res.json({ success: true, data: product });
});

export const deleteProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);

  if (req.user!.role === 'vendor') {
    const vendor = await Vendor.findOne({ user: req.user!._id });
    if (!vendor || product.vendor.toString() !== vendor._id.toString()) {
      throw new AppError('Not authorized', 403);
    }
  }

  product.isActive = false;
  await product.save();
  res.json({ success: true, message: 'Product deleted' });
});

export const bulkUploadProducts = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { products } = req.body;
  if (!Array.isArray(products)) throw new AppError('Products array required', 400);

  let vendorId = req.body.vendor;
  if (req.user!.role === 'vendor') {
    const vendor = await Vendor.findOne({ user: req.user!._id });
    if (!vendor) throw new AppError('Vendor profile not found', 404);
    vendorId = vendor._id;
  }

  const created = await Product.insertMany(
    products.map((p: Record<string, unknown>) => ({
      ...p,
      slug: slugify(p.name as string) + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      vendor: vendorId,
    }))
  );

  res.status(201).json({ success: true, data: created, count: created.length });
});

export const getRelatedProducts = asyncHandler(async (req: AuthRequest, res: Response) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);

  const related = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isActive: true,
  })
    .limit(8)
    .populate('brand', 'name');

  res.json({ success: true, data: related });
});
