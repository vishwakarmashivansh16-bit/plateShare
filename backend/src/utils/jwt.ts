import jwt from 'jsonwebtoken';
import { env } from '@/config/env';
import type { UserRole } from '@/types/domain';

export type JwtPayload = {
  sub: string;
  role: UserRole;
};

export function signAccessToken(input: { userId: string; role: UserRole }) {
  const payload: JwtPayload = { sub: input.userId, role: input.role };
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}

export function verifyAccessToken(token: string) {
  const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
  return { userId: decoded.sub, role: decoded.role };
}

