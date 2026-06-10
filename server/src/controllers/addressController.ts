import { Response } from 'express';
import { Address } from '../models/Address';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { AuthRequest } from '../middleware/auth';

export const getAddresses = asyncHandler(async (req: AuthRequest, res: Response) => {
  const addresses = await Address.find({ user: req.user!._id }).sort('-isDefault');
  res.json({ success: true, data: addresses });
});

export const createAddress = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (req.body.isDefault) {
    await Address.updateMany({ user: req.user!._id }, { isDefault: false });
  }
  const address = await Address.create({ ...req.body, user: req.user!._id });
  res.status(201).json({ success: true, data: address });
});

export const updateAddress = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (req.body.isDefault) {
    await Address.updateMany({ user: req.user!._id }, { isDefault: false });
  }
  const address = await Address.findOneAndUpdate(
    { _id: req.params.id, user: req.user!._id },
    req.body,
    { new: true }
  );
  if (!address) throw new AppError('Address not found', 404);
  res.json({ success: true, data: address });
});

export const deleteAddress = asyncHandler(async (req: AuthRequest, res: Response) => {
  const address = await Address.findOneAndDelete({ _id: req.params.id, user: req.user!._id });
  if (!address) throw new AppError('Address not found', 404);
  res.json({ success: true, message: 'Address deleted' });
});
