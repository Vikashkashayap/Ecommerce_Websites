import { Response } from 'express';
import { User } from '../models/User';
import { Order } from '../models/Order';
import { Product } from '../models/Product';
import { Coupon } from '../models/Coupon';
import { Category } from '../models/Category';
import { Brand } from '../models/Brand';
import { Review } from '../models/Review';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth';

export const getDashboardStats = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const [
    totalUsers,
    totalProducts,
    totalOrders,
    ordersAwaiting,
    ordersProcessing,
    ordersShipped,
    ordersDelivered,
    ordersCancelled,
    totalCategories,
    totalBrands,
    totalReviews,
    outOfStock,
    orders,
    lastMonthOrders,
    revenueData,
    topSelling,
    topRated,
  ] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments({ isActive: true }),
    Order.countDocuments(),
    Order.countDocuments({ paymentStatus: 'pending' }),
    Order.countDocuments({ orderStatus: 'processing', paymentStatus: { $ne: 'pending' } }),
    Order.countDocuments({ orderStatus: 'shipped' }),
    Order.countDocuments({ orderStatus: 'delivered' }),
    Order.countDocuments({ orderStatus: 'cancelled' }),
    Category.countDocuments({ isActive: true }),
    Brand.countDocuments({ isActive: true }),
    Review.countDocuments({ isApproved: true }),
    Product.countDocuments({ isActive: true, stock: { $lte: 0 } }),
    Order.find({ createdAt: { $gte: startOfMonth } }),
    Order.find({ createdAt: { $gte: startOfLastMonth, $lt: startOfMonth } }),
    Order.aggregate([
      { $match: { isPaid: true } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$totalPrice' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 30 },
    ]),
    Order.aggregate([
      { $unwind: '$items' },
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
    Product.find({ isActive: true })
      .sort({ rating: -1, numReviews: -1 })
      .limit(10)
      .select('name images rating numReviews'),
  ]);

  const totalRevenue = orders.reduce((sum, o) => sum + (o.isPaid ? o.totalPrice : 0), 0);
  const lastMonthRevenue = lastMonthOrders.reduce((sum, o) => sum + (o.isPaid ? o.totalPrice : 0), 0);
  const revenueGrowth = lastMonthRevenue ? ((totalRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 : 0;

  const orderStatusCounts = await Order.aggregate([
    { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
  ]);

  res.json({
    success: true,
    data: {
      totalUsers,
      totalProducts,
      totalOrders,
      ordersAwaiting,
      ordersProcessing,
      ordersShipped,
      ordersDelivered,
      ordersCancelled,
      totalCategories,
      totalBrands,
      totalReviews,
      outOfStock,
      totalRevenue,
      revenueGrowth: Math.round(revenueGrowth * 100) / 100,
      monthlyOrders: orders.length,
      revenueData,
      orderStatusCounts,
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

export const getUsers = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { role, page = 1, limit = 20 } = req.query;
  const filter: Record<string, unknown> = {};
  if (role) filter.role = role;

  const skip = (Number(page) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(filter).select('-password -refreshToken').skip(skip).limit(Number(limit)).sort('-createdAt'),
    User.countDocuments(filter),
  ]);

  res.json({ success: true, data: users, pagination: { page: Number(page), total } });
});

export const blockUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isBlocked: req.body.isBlocked }, { new: true });
  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, data: user });
});

export const deleteUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  res.json({ success: true, message: 'User deleted' });
});

export const getCoupons = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const coupons = await Coupon.find().sort('-createdAt');
  res.json({ success: true, data: coupons });
});

export const createCoupon = asyncHandler(async (req: AuthRequest, res: Response) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ success: true, data: coupon });
});

export const updateCoupon = asyncHandler(async (req: AuthRequest, res: Response) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!coupon) throw new AppError('Coupon not found', 404);
  res.json({ success: true, data: coupon });
});

export const deleteCoupon = asyncHandler(async (req: AuthRequest, res: Response) => {
  await Coupon.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Coupon deleted' });
});
