import { Response } from 'express';
import { Vendor } from '../models/Vendor';
import { Wallet } from '../models/Wallet';
import { Product } from '../models/Product';
import { Order } from '../models/Order';
import { Banner } from '../models/Banner';
import { Category } from '../models/Category';
import { Brand } from '../models/Brand';
import { Review } from '../models/Review';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth';

const getVendorOrFail = async (userId: string | { toString(): string }) => {
  const vendor = await Vendor.findOne({ user: userId.toString() });
  if (!vendor) throw new AppError('Vendor profile not found', 404);
  return vendor;
};

export const getVendorDashboard = asyncHandler(async (req: AuthRequest, res: Response) => {
  const vendor = await Vendor.findOne({ user: req.user!._id });
  if (!vendor) throw new AppError('Vendor profile not found', 404);

  const vendorId = vendor._id;
  const orderMatch = { 'items.vendor': vendorId };

  const vendorProductIds = await Product.find({ vendor: vendorId }).select('_id');

  const [
    products,
    allProducts,
    totalOrders,
    ordersAwaiting,
    ordersProcessing,
    ordersShipped,
    ordersDelivered,
    ordersCancelled,
    totalCategories,
    totalBrands,
    totalReviews,
    totalCustomers,
    outOfStock,
    heroSlides,
    wallet,
    topSelling,
    topRated,
  ] = await Promise.all([
    Product.countDocuments({ vendor: vendorId, isActive: true }),
    Product.countDocuments({ vendor: vendorId }),
    Order.countDocuments(orderMatch),
    Order.countDocuments({ ...orderMatch, paymentStatus: 'pending' }),
    Order.countDocuments({ ...orderMatch, orderStatus: 'processing', paymentStatus: { $ne: 'pending' } }),
    Order.countDocuments({ ...orderMatch, orderStatus: 'shipped' }),
    Order.countDocuments({ ...orderMatch, orderStatus: 'delivered' }),
    Order.countDocuments({ ...orderMatch, orderStatus: 'cancelled' }),
    Category.countDocuments({ isActive: true }),
    Brand.countDocuments({ isActive: true }),
    Review.countDocuments({ product: { $in: vendorProductIds }, isApproved: true }),
    Order.distinct('user', orderMatch),
    Product.countDocuments({ vendor: vendorId, isActive: true, stock: { $lte: 0 } }),
    Banner.countDocuments({ vendor: vendorId, position: 'hero', isActive: true }),
    Wallet.findOne({ vendor: vendorId }),
    Order.aggregate([
      { $match: orderMatch },
      { $unwind: '$items' },
      { $match: { 'items.vendor': vendorId } },
      {
        $group: {
          _id: '$items.product',
          sold: { $sum: '$items.quantity' },
          name: { $first: '$items.name' },
          image: { $first: '$items.image' },
        },
      },
      { $sort: { sold: -1 } },
      { $limit: 10 },
    ]),
    Product.find({ vendor: vendorId, isActive: true })
      .sort({ rating: -1, numReviews: -1 })
      .limit(10)
      .select('name images rating numReviews'),
  ]);

  const revenue = await Order.aggregate([
    { $match: { ...orderMatch, isPaid: true } },
    { $unwind: '$items' },
    { $match: { 'items.vendor': vendorId } },
    { $group: { _id: null, total: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
  ]);

  res.json({
    success: true,
    data: {
      vendor,
      products,
      allProducts,
      orders: totalOrders,
      ordersAwaiting,
      ordersProcessing,
      ordersShipped,
      ordersDelivered,
      ordersCancelled,
      totalCategories,
      totalBrands,
      totalReviews,
      totalUsers: totalCustomers.length,
      totalProducts: products,
      totalOrders,
      outOfStock,
      heroSlides,
      revenue: revenue[0]?.total || 0,
      wallet,
      topSellingProducts: topSelling.map((p) => ({
        _id: p._id,
        name: p.name,
        image: p.image,
        sold: p.sold,
      })),
      topRatedProducts: topRated.map((p) => ({
        _id: p._id,
        name: p.name,
        image: p.images?.[0],
        rating: p.rating,
        numReviews: p.numReviews,
      })),
    },
  });
});

export const getVendorCustomers = asyncHandler(async (req: AuthRequest, res: Response) => {
  const vendor = await getVendorOrFail(req.user!._id);
  const orders = await Order.find({ 'items.vendor': vendor._id })
    .populate('user', 'name email phone isBlocked')
    .select('user createdAt totalPrice')
    .sort('-createdAt');

  const customerMap = new Map<string, {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    isBlocked?: boolean;
    orderCount: number;
    totalSpent: number;
    lastOrder: Date;
  }>();

  for (const order of orders) {
    const user = order.user as unknown as {
      _id: { toString(): string };
      name: string;
      email: string;
      phone?: string;
      isBlocked?: boolean;
    };
    if (!user?._id) continue;

    const id = user._id.toString();
    const existing = customerMap.get(id);
    if (!existing) {
      customerMap.set(id, {
        _id: id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        isBlocked: user.isBlocked,
        orderCount: 1,
        totalSpent: order.totalPrice,
        lastOrder: order.createdAt,
      });
    } else {
      existing.orderCount += 1;
      existing.totalSpent += order.totalPrice;
      if (order.createdAt > existing.lastOrder) existing.lastOrder = order.createdAt;
    }
  }

  res.json({ success: true, data: Array.from(customerMap.values()) });
});

export const getVendorProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const vendor = await Vendor.findOne({ user: req.user!._id }).populate('user', 'name email phone');
  if (!vendor) throw new AppError('Vendor profile not found', 404);
  res.json({ success: true, data: vendor });
});

export const updateVendorProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const vendor = await Vendor.findOneAndUpdate({ user: req.user!._id }, req.body, { new: true });
  if (!vendor) throw new AppError('Vendor profile not found', 404);
  res.json({ success: true, data: vendor });
});

export const getAllVendors = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const vendors = await Vendor.find().populate('user', 'name email phone').sort('-createdAt');
  res.json({ success: true, data: vendors });
});

export const approveVendor = asyncHandler(async (req: AuthRequest, res: Response) => {
  const vendor = await Vendor.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
  if (!vendor) throw new AppError('Vendor not found', 404);
  res.json({ success: true, data: vendor });
});

export const getVendorBanners = asyncHandler(async (req: AuthRequest, res: Response) => {
  const vendor = await getVendorOrFail(req.user!._id.toString());
  const banners = await Banner.find({ vendor: vendor._id, position: 'hero' }).sort({ order: 1, createdAt: -1 });
  res.json({ success: true, data: banners });
});

export const createVendorBanner = asyncHandler(async (req: AuthRequest, res: Response) => {
  const vendor = await getVendorOrFail(req.user!._id.toString());
  const count = await Banner.countDocuments({ vendor: vendor._id, position: 'hero' });
  const banner = await Banner.create({
    title: req.body.title,
    subtitle: req.body.subtitle,
    image: req.body.image,
    mobileImage: req.body.mobileImage,
    link: req.body.link || '/products',
    buttonText: req.body.buttonText || 'Shop Now',
    position: 'hero',
    order: req.body.order ?? count,
    isActive: req.body.isActive ?? true,
    vendor: vendor._id,
  });
  res.status(201).json({ success: true, data: banner });
});

export const updateVendorBanner = asyncHandler(async (req: AuthRequest, res: Response) => {
  const vendor = await getVendorOrFail(req.user!._id.toString());
  const banner = await Banner.findOneAndUpdate(
    { _id: req.params.id, vendor: vendor._id },
    {
      title: req.body.title,
      subtitle: req.body.subtitle,
      image: req.body.image,
      mobileImage: req.body.mobileImage,
      link: req.body.link,
      buttonText: req.body.buttonText,
      order: req.body.order,
      isActive: req.body.isActive,
    },
    { new: true }
  );
  if (!banner) throw new AppError('Banner not found', 404);
  res.json({ success: true, data: banner });
});

export const deleteVendorBanner = asyncHandler(async (req: AuthRequest, res: Response) => {
  const vendor = await getVendorOrFail(req.user!._id.toString());
  const banner = await Banner.findOneAndDelete({ _id: req.params.id, vendor: vendor._id });
  if (!banner) throw new AppError('Banner not found', 404);
  res.json({ success: true, message: 'Banner deleted' });
});

export const requestWithdrawal = asyncHandler(async (req: AuthRequest, res: Response) => {
  const vendor = await Vendor.findOne({ user: req.user!._id });
  if (!vendor) throw new AppError('Vendor not found', 404);

  const { amount, bankDetails } = req.body;
  const wallet = await Wallet.findOne({ vendor: vendor._id });
  if (!wallet || wallet.balance < amount) throw new AppError('Insufficient balance', 400);

  wallet.withdrawalRequests.push({ amount, bankDetails, status: 'pending', requestedAt: new Date() });
  wallet.balance -= amount;
  wallet.pendingBalance += amount;
  await wallet.save();

  res.json({ success: true, data: wallet });
});

export const processWithdrawal = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { vendorId, requestIndex, status, note } = req.body;
  const wallet = await Wallet.findOne({ vendor: vendorId });
  if (!wallet) throw new AppError('Wallet not found', 404);

  const request = wallet.withdrawalRequests[requestIndex];
  if (!request) throw new AppError('Withdrawal request not found', 404);

  request.status = status;
  request.processedAt = new Date();
  request.note = note;

  if (status === 'approved' || status === 'paid') {
    wallet.pendingBalance -= request.amount;
    wallet.totalWithdrawn += request.amount;
    wallet.transactions.push({
      type: 'debit',
      amount: request.amount,
      description: 'Withdrawal',
      date: new Date(),
    });
  } else if (status === 'rejected') {
    wallet.balance += request.amount;
    wallet.pendingBalance -= request.amount;
  }

  await wallet.save();
  res.json({ success: true, data: wallet });
});
