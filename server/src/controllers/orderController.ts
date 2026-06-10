import { Response } from 'express';
import crypto from 'crypto';
import { Order } from '../models/Order';
import { Product } from '../models/Product';
import { Cart } from '../models/Cart';
import { Coupon } from '../models/Coupon';
import { Wallet } from '../models/Wallet';
import { Notification } from '../models/Notification';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth';
import { getRazorpay } from '../config/razorpay';
import { generateGSTInvoice } from '../services/invoiceService';
import { sendOrderConfirmation } from '../services/emailService';
import { sendOrderStatusWhatsApp } from '../services/whatsappService';
import { Vendor } from '../models/Vendor';

const generateOrderNumber = () => `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

const calculateTotals = async (items: { product: string; variantId?: string; quantity: number }[], couponCode?: string) => {
  let itemsPrice = 0;
  const orderItems = [];

  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product || !product.isActive) throw new AppError(`Product not found: ${item.product}`, 404);

    let price = product.basePrice;
    let stock = product.stock;
    if (item.variantId) {
      const variant = product.variants.find((v) => (v as unknown as { _id: string })._id?.toString() === item.variantId);
      if (!variant) throw new AppError('Variant not found', 404);
      price = variant.price;
      stock = variant.stock;
    }

    if (stock < item.quantity) throw new AppError(`Insufficient stock for ${product.name}`, 400);

    itemsPrice += price * item.quantity;
    orderItems.push({
      product: product._id,
      variantId: item.variantId,
      name: product.name,
      image: product.images[0] || '',
      price,
      quantity: item.quantity,
      vendor: product.vendor,
    });
  }

  const taxPrice = Math.round(itemsPrice * 0.18 * 100) / 100;
  const shippingPrice = itemsPrice > 999 ? 0 : 49;
  let discountAmount = 0;

  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
    if (coupon && itemsPrice >= coupon.minOrderAmount) {
      if (coupon.discountType === 'percentage') {
        discountAmount = (itemsPrice * coupon.discountValue) / 100;
        if (coupon.maxDiscount) discountAmount = Math.min(discountAmount, coupon.maxDiscount);
      } else {
        discountAmount = coupon.discountValue;
      }
    }
  }

  const totalPrice = itemsPrice + taxPrice + shippingPrice - discountAmount;
  return { itemsPrice, taxPrice, shippingPrice, discountAmount, totalPrice, orderItems };
};

export const createOrder = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { items, shippingAddress, paymentMethod, couponCode } = req.body;
  const totals = await calculateTotals(items, couponCode);

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: req.user!._id,
    items: totals.orderItems,
    shippingAddress,
    paymentMethod,
    couponCode,
    ...totals,
    statusHistory: [{ status: 'processing', date: new Date() }],
    invoiceNumber: `INV-${Date.now()}`,
  });

  if (paymentMethod === 'razorpay') {
    const razorpayOrder = await getRazorpay().orders.create({
      amount: Math.round(totals.totalPrice * 100),
      currency: 'INR',
      receipt: order.orderNumber,
    });
    order.razorpayOrderId = razorpayOrder.id;
    await order.save();
    return res.status(201).json({
      success: true,
      data: { order, razorpayOrderId: razorpayOrder.id, amount: razorpayOrder.amount, key: process.env.RAZORPAY_KEY_ID },
    });
  }

  // COD
  await deductStock(order);
  order.gstInvoice = generateGSTInvoice(order, { name: 'ShopVerse', gstin: '29AAAAA0000A1Z5' });
  await order.save();
  await sendOrderConfirmation(req.user!.email, order.orderNumber, order.totalPrice);
  await Cart.findOneAndUpdate({ user: req.user!._id }, { items: [], couponCode: null });

  res.status(201).json({ success: true, data: order });
});

const deductStock = async (order: typeof Order.prototype) => {
  for (const item of order.items) {
    const product = await Product.findById(item.product);
    if (!product) continue;
    if (item.variantId) {
      const variant = product.variants.find((v) => (v as unknown as { _id: string })._id?.toString() === item.variantId);
      if (variant) variant.stock -= item.quantity;
    } else {
      product.stock -= item.quantity;
    }
    await product.save();
  }
};

export const verifyPayment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;
  const body = razorpayOrderId + '|' + razorpayPaymentId;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
    .update(body)
    .digest('hex');

  if (expectedSignature !== razorpaySignature) throw new AppError('Invalid payment signature', 400);

  const order = await Order.findById(orderId);
  if (!order) throw new AppError('Order not found', 404);

  order.isPaid = true;
  order.paidAt = new Date();
  order.paymentStatus = 'paid';
  order.razorpayPaymentId = razorpayPaymentId;
  order.razorpaySignature = razorpaySignature;
  order.gstInvoice = generateGSTInvoice(order, { name: 'ShopVerse', gstin: '29AAAAA0000A1Z5' });
  await order.save();
  await deductStock(order);
  await creditVendorWallets(order);
  await sendOrderConfirmation(req.user!.email, order.orderNumber, order.totalPrice);
  await Cart.findOneAndUpdate({ user: req.user!._id }, { items: [], couponCode: null });

  res.json({ success: true, data: order });
});

const creditVendorWallets = async (order: typeof Order.prototype) => {
  const vendorTotals = new Map<string, number>();
  for (const item of order.items) {
    const vid = item.vendor.toString();
    vendorTotals.set(vid, (vendorTotals.get(vid) || 0) + item.price * item.quantity);
  }

  for (const [vendorId, amount] of vendorTotals) {
    const vendor = await Vendor.findById(vendorId);
    if (!vendor) continue;
    const commission = (amount * vendor.commissionRate) / 100;
    const earning = amount - commission;

    await Wallet.findOneAndUpdate(
      { vendor: vendorId },
      {
        $inc: { balance: earning, totalEarnings: earning },
        $push: {
          transactions: {
            type: 'credit',
            amount: earning,
            description: `Order ${order.orderNumber}`,
            orderId: order._id,
            date: new Date(),
          },
        },
      }
    );
  }
};

export const getMyOrders = asyncHandler(async (req: AuthRequest, res: Response) => {
  const orders = await Order.find({ user: req.user!._id }).sort('-createdAt');
  res.json({ success: true, data: orders });
});

export const getOrderById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const order = await Order.findById(req.params.id).populate('items.product', 'name images slug');
  if (!order) throw new AppError('Order not found', 404);
  if (req.user!.role === 'customer' && order.user.toString() !== req.user!._id.toString()) {
    throw new AppError('Not authorized', 403);
  }
  res.json({ success: true, data: order });
});

export const getAllOrders = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter: Record<string, unknown> = {};
  if (status) filter.orderStatus = status;

  if (req.user!.role === 'vendor') {
    const vendor = await Vendor.findOne({ user: req.user!._id });
    if (!vendor) throw new AppError('Vendor not found', 404);
    filter['items.vendor'] = vendor._id;
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [orders, total] = await Promise.all([
    Order.find(filter).populate('user', 'name email').sort('-createdAt').skip(skip).limit(Number(limit)),
    Order.countDocuments(filter),
  ]);

  res.json({ success: true, data: orders, pagination: { page: Number(page), total } });
});

export const updateOrderStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status, trackingNumber, note } = req.body;
  const order = await Order.findById(req.params.id).populate('user', 'email phone');
  if (!order) throw new AppError('Order not found', 404);

  order.orderStatus = status;
  if (trackingNumber) order.trackingNumber = trackingNumber;
  if (status === 'delivered') {
    order.isDelivered = true;
    order.deliveredAt = new Date();
  }
  order.statusHistory.push({ status, date: new Date(), note });
  await order.save();

  const user = order.user as unknown as { email: string; phone?: string };
  await Notification.create({
    user: order.user,
    title: 'Order Status Updated',
    message: `Your order ${order.orderNumber} is now ${status}`,
    type: 'order',
    link: `/dashboard/orders/${order._id}`,
  });

  if (user?.phone) await sendOrderStatusWhatsApp(user.phone, order.orderNumber, status);

  res.json({ success: true, data: order });
});

export const getInvoice = asyncHandler(async (req: AuthRequest, res: Response) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found', 404);
  const invoice = order.gstInvoice || generateGSTInvoice(order, { name: 'ShopVerse', gstin: '29AAAAA0000A1Z5' });
  res.json({ success: true, data: invoice });
});
