import type { RequestHandler } from 'express';
import type { ZodSchema } from 'zod';
import { HttpError } from './http';

export function validateBody<T>(schema: ZodSchema<T>): RequestHandler {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return next(new HttpError(400, 'Invalid request body', { details: parsed.error.flatten() }));
    req.body = parsed.data as any;
    next();
  };
}

export function validateQuery<T>(schema: ZodSchema<T>): RequestHandler {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.query);
    if (!parsed.success) return next(new HttpError(400, 'Invalid query params', { details: parsed.error.flatten() }));
    req.query = parsed.data as any;
    next();
  };
}

