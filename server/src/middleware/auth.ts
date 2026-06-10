import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/User';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';

export interface AuthRequest extends Request {
  user?: IUser;
}

interface JwtPayload {
  id: string;
  role: string;
}

const extractToken = (req: Request): string | null => {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) return authHeader.split(' ')[1];
  if (req.cookies?.accessToken) return req.cookies.accessToken;
  return null;
};

export const protect = asyncHandler(async (req: AuthRequest, _res: Response, next: NextFunction) => {
  const token = extractToken(req);
  if (!token) throw new AppError('Not authorized, no token', 401);

  const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET!) as JwtPayload;
  const user = await User.findById(decoded.id);
  if (!user) throw new AppError('User not found', 401);
  if (user.isBlocked) throw new AppError('Account is blocked', 403);

  req.user = user;
  next();
});

export const authorize = (...roles: string[]) =>
  asyncHandler(async (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError('Not authorized for this action', 403);
    }
    next();
  });

export const optionalAuth = asyncHandler(async (req: AuthRequest, _res: Response, next: NextFunction) => {
  const token = extractToken(req);
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET!) as JwtPayload;
      const user = await User.findById(decoded.id);
      if (user && !user.isBlocked) req.user = user;
    } catch {
      // ignore invalid token
    }
  }
  next();
});
