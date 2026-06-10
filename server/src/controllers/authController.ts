import { Response } from 'express';
import { OAuth2Client } from 'google-auth-library';
import crypto from 'crypto';
import { User } from '../models/User';
import { Admin } from '../models/Admin';
import { Vendor } from '../models/Vendor';
import { Wallet } from '../models/Wallet';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import {
  generateAccessToken,
  generateRefreshToken,
  setTokenCookies,
  clearTokenCookies,
} from '../utils/generateToken';
import { AuthRequest } from '../middleware/auth';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const register = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { name, email, password, phone, role } = req.body;
  const exists = await User.findOne({ email });
  if (exists) throw new AppError('Email already registered', 400);

  const userRole = role === 'vendor' ? 'vendor' : 'customer';
  const user = await User.create({ name, email, password, phone, role: userRole });

  if (userRole === 'vendor') {
    const storeName = req.body.storeName || `${name}'s Store`;
    const storeSlug = storeName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const vendor = await Vendor.create({
      user: user._id,
      storeName,
      storeSlug: `${storeSlug}-${Date.now().toString(36)}`,
    });
    await Wallet.create({ vendor: vendor._id });
  }

  const accessToken = generateAccessToken({ id: user._id.toString(), role: user.role });
  const refreshToken = generateRefreshToken({ id: user._id.toString(), role: user.role });
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  setTokenCookies(res, accessToken, refreshToken);

  res.status(201).json({
    success: true,
    data: {
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      accessToken,
    },
  });
});

export const login = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password +refreshToken');
  if (!user || !user.password) throw new AppError('Invalid credentials', 401);
  if (user.isBlocked) throw new AppError('Account is blocked', 403);

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new AppError('Invalid credentials', 401);

  const accessToken = generateAccessToken({ id: user._id.toString(), role: user.role });
  const refreshToken = generateRefreshToken({ id: user._id.toString(), role: user.role });
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  if (user.role === 'admin') {
    await Admin.findOneAndUpdate({ user: user._id }, { lastLogin: new Date() });
  }

  setTokenCookies(res, accessToken, refreshToken);

  res.json({
    success: true,
    data: {
      user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
      accessToken,
    },
  });
});

export const googleLogin = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { credential } = req.body;
  if (!credential) throw new AppError('Google credential required', 400);

  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();
  if (!payload?.email) throw new AppError('Invalid Google token', 401);

  let user = await User.findOne({ $or: [{ email: payload.email }, { googleId: payload.sub }] });

  if (!user) {
    user = await User.create({
      name: payload.name || payload.email.split('@')[0],
      email: payload.email,
      googleId: payload.sub,
      avatar: payload.picture,
      isEmailVerified: true,
      role: 'customer',
    });
  } else if (!user.googleId) {
    user.googleId = payload.sub;
    if (payload.picture) user.avatar = payload.picture;
    await user.save();
  }

  if (user.isBlocked) throw new AppError('Account is blocked', 403);

  const accessToken = generateAccessToken({ id: user._id.toString(), role: user.role });
  const refreshToken = generateRefreshToken({ id: user._id.toString(), role: user.role });
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  setTokenCookies(res, accessToken, refreshToken);

  res.json({
    success: true,
    data: {
      user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
      accessToken,
    },
  });
});

export const refreshToken = asyncHandler(async (req: AuthRequest, res: Response) => {
  const token = req.cookies?.refreshToken || req.body.refreshToken;
  if (!token) throw new AppError('Refresh token required', 401);

  const jwt = await import('jsonwebtoken');
  const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET!) as { id: string; role: string };
  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || user.refreshToken !== token) throw new AppError('Invalid refresh token', 401);

  const accessToken = generateAccessToken({ id: user._id.toString(), role: user.role });
  const newRefreshToken = generateRefreshToken({ id: user._id.toString(), role: user.role });
  user.refreshToken = newRefreshToken;
  await user.save({ validateBeforeSave: false });

  setTokenCookies(res, accessToken, newRefreshToken);
  res.json({ success: true, data: { accessToken } });
});

export const logout = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (req.user) {
    await User.findByIdAndUpdate(req.user._id, { refreshToken: null });
  }
  clearTokenCookies(res);
  res.json({ success: true, message: 'Logged out' });
});

export const getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user!._id);
  res.json({ success: true, data: user });
});

export const updateProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { name, phone, avatar } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user!._id,
    { name, phone, avatar },
    { new: true, runValidators: true }
  );
  res.json({ success: true, data: user });
});

export const changePassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user!._id).select('+password');
  if (!user?.password) throw new AppError('Cannot change password for social login', 400);

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) throw new AppError('Current password is incorrect', 400);

  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password updated' });
});

export const forgotPassword = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) throw new AppError('No user found with that email', 404);

  const resetToken = crypto.randomBytes(32).toString('hex');
  user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  res.json({ success: true, message: 'Reset token sent to email', resetToken });
});
