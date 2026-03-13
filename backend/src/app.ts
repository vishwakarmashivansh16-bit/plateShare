import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from '@/config/env';
import { notFound } from '@/middleware/notFound';
import { errorHandler } from '@/middleware/errorHandler';
import { authRoutes } from '@/routes/auth.routes';
import { foodRoutes } from '@/routes/food.routes';
import { reservationRoutes } from '@/routes/reservation.routes';
import { donationRoutes } from '@/routes/donation.routes';
import { impactRoutes } from '@/routes/impact.routes';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin) return cb(null, true);
        if (env.CORS_ORIGINS.includes(origin)) return cb(null, true);
        return cb(new Error('Not allowed by CORS'));
      },
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(morgan('dev'));

  app.get('/health', (_req, res) => res.json({ ok: true }));

  app.use(authRoutes);
  app.use(foodRoutes);
  app.use(reservationRoutes);
  app.use(donationRoutes);
  app.use(impactRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

