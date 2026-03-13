import type { RequestHandler } from 'express';
import { z } from 'zod';
import { createUser, getUserByEmail, toPublicUser } from '@/models/user.model';
import { createRestaurant } from '@/models/restaurant.model';
import { HttpError, assert } from '@/utils/http';
import { newId } from '@/utils/ids';
import { hashPassword, verifyPassword } from '@/utils/password';
import { signAccessToken } from '@/utils/jwt';

export const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(72),
  role: z.enum(['user', 'restaurant', 'ngo']),
  name: z.string().min(2).max(120),
  // Restaurant-only optional profile fields (used when role='restaurant')
  restaurant: z
    .object({
      displayName: z.string().min(2).max(140),
      phone: z.string().min(7).max(40).optional(),
      address: z.string().min(5).max(240),
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(72),
});

export const signup: RequestHandler = async (req, res, next) => {
  try {
    const body = req.body as z.infer<typeof signupSchema>;
    const exists = await getUserByEmail(body.email.toLowerCase());
    if (exists) throw new HttpError(409, 'Email already in use', { code: 'EMAIL_TAKEN' });

    if (body.role === 'restaurant') {
      assert(body.restaurant, 400, 'Missing restaurant profile for role=restaurant', 'MISSING_RESTAURANT_PROFILE');
    }

    const userId = newId('usr');
    const passwordHash = await hashPassword(body.password);
    const user = await createUser({
      id: userId,
      email: body.email.toLowerCase(),
      passwordHash,
      role: body.role,
      name: body.name,
    });

    if (body.role === 'restaurant') {
      const r = body.restaurant!;
      await createRestaurant({
        id: newId('rst'),
        userId,
        displayName: r.displayName,
        phone: r.phone ?? null,
        address: r.address,
        lat: r.lat,
        lng: r.lng,
      });
    }

    const token = signAccessToken({ userId, role: body.role });
    res.status(201).json({ user: toPublicUser(user!), token });
  } catch (e) {
    next(e);
  }
};

export const login: RequestHandler = async (req, res, next) => {
  try {
    const body = req.body as z.infer<typeof loginSchema>;
    const user = await getUserByEmail(body.email.toLowerCase());
    if (!user) throw new HttpError(401, 'Invalid email or password');
    const ok = await verifyPassword(body.password, user.passwordHash);
    if (!ok) throw new HttpError(401, 'Invalid email or password');
    const token = signAccessToken({ userId: user.id, role: user.role });
    res.json({ user: toPublicUser(user), token });
  } catch (e) {
    next(e);
  }
};

