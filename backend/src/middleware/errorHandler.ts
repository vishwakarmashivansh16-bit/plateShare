import type { ErrorRequestHandler } from 'express';
import { HttpError } from '@/utils/http';

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const isHttp = err instanceof HttpError;
  const status = isHttp ? err.status : 500;

  const payload = {
    error: {
      message: isHttp ? err.message : 'Internal server error',
      code: isHttp ? err.code : 'INTERNAL_ERROR',
      details: isHttp ? err.details : undefined,
    },
  };

  if (status >= 500) {
    // Minimal logging; swap for structured logger in production
    // eslint-disable-next-line no-console
    console.error(err);
  }

  res.status(status).json(payload);
};

