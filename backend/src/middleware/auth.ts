import type { RequestHandler } from 'express';
import { HttpError } from '@/utils/http';
import { verifyAccessToken } from '@/utils/jwt';
import type { UserRole } from '@/types/domain';

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.header('Authorization');
  if (!header?.startsWith('Bearer ')) return next(new HttpError(401, 'Missing Authorization header'));
  const token = header.slice('Bearer '.length).trim();
  try {
    const { userId, role } = verifyAccessToken(token);
    req.auth = { userId, role };
    return next();
  } catch {
    return next(new HttpError(401, 'Invalid or expired token'));
  }
};

export function requireRole(...roles: UserRole[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.auth) return next(new HttpError(401, 'Not authenticated'));
    if (!roles.includes(req.auth.role)) return next(new HttpError(403, 'Forbidden'));
    next();
  };
}

