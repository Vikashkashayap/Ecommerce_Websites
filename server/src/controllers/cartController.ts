import { Response } from 'express';
import { Cart } from '../models/Cart';
import { Product } from '../models/Product';
import { Coupon } from '../models/Coupon';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth';
import { sendAbandonedCartEmail } from '../services/emailService';

export const getCart = asyncHandler(async (req: AuthRequest, res: Response) => {
  let cart = await Cart.findOne({ user: req.user!._id }).populate('items.product');
  if (!cart) cart = await Cart.create({ user: req.user!._id, items: [] });
  res.json({ success: true, data: cart });
});

export const addToCart = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { productId, variantId, quantity = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found', 404);

  let price = product.basePrice;
  if (variantId) {
    const variant = product.variants.find((v) => (v as unknown as { _id: string })._id?.toString() === variantId);
    if (!variant) throw new AppError('Variant not found', 404);
    price = variant.price;
  }

  let cart = await Cart.findOne({ user: req.user!._id });
  if (!cart) cart = await Cart.create({ user: req.user!._id, items: [] });

  const existingIndex = cart.items.findIndex(
    (i) => i.product.toString() === productId && i.variantId === variantId
  );

  if (existingIndex > -1) {
    cart.items[existingIndex].quantity += quantity;
  } else {
    cart.items.push({ product: productId, variantId, quantity, price });
  }

  cart.lastActivity = new Date();
  await cart.save();
  await cart.populate('items.product');
  res.json({ success: true, data: cart });
});

export const updateCartItem = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user!._id });
  if (!cart) throw new AppError('Cart not found', 404);

  const itemIndex = cart.items.findIndex((i) => (i as unknown as { _id: string })._id?.toString() === req.params.itemId);
  if (itemIndex === -1) throw new AppError('Item not found', 404);

  if (quantity <= 0) {
    cart.items.splice(itemIndex, 1);
  } else {
    cart.items[itemIndex].quantity = quantity;
  }

  cart.lastActivity = new Date();
  await cart.save();
  await cart.populate('items.product');
  res.json({ success: true, data: cart });
});

export const removeFromCart = asyncHandler(async (req: AuthRequest, res: Response) => {
  const cart = await Cart.findOne({ user: req.user!._id });
  if (!cart) throw new AppError('Cart not found', 404);
  cart.items = cart.items.filter((i) => (i as unknown as { _id: string })._id?.toString() !== req.params.itemId);
  await cart.save();
  res.json({ success: true, data: cart });
});

export const applyCoupon = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { code } = req.body;
  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
  if (!coupon) throw new AppError('Invalid coupon', 400);
  if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new AppError('Coupon expired', 400);
  if (coupon.usedCount >= coupon.usageLimit) throw new AppError('Coupon usage limit reached', 400);

  const cart = await Cart.findOneAndUpdate(
    { user: req.user!._id },
    { couponCode: code.toUpperCase() },
    { new: true }
  ).populate('items.product');

  res.json({ success: true, data: { cart, coupon } });
});

export const recoverAbandonedCarts = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const carts = await Cart.find({
    items: { $ne: [] },
    lastActivity: { $lt: cutoff },
    recoveryEmailSent: false,
  }).populate('user', 'email');

  let sent = 0;
  for (const cart of carts) {
    const user = cart.user as unknown as { email?: string };
    if (user?.email) {
      await sendAbandonedCartEmail(user.email, cart.items.length);
      cart.recoveryEmailSent = true;
      await cart.save();
      sent++;
    }
  }

  res.json({ success: true, message: `${sent} recovery emails sent` });
});
