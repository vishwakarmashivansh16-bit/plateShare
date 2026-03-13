import { Router } from 'express';
import { requireAuth, requireRole } from '@/middleware/auth';
import { validateBody } from '@/utils/validate';
import { confirmPickup, confirmPickupSchema, listMyReservations, reserve, reserveSchema } from '@/controllers/reservation.controller';

export const reservationRoutes = Router();

reservationRoutes.post('/reserve', requireAuth, requireRole('user'), validateBody(reserveSchema), reserve);
reservationRoutes.get('/reservations', requireAuth, requireRole('user'), listMyReservations);
reservationRoutes.post('/confirm-pickup', requireAuth, validateBody(confirmPickupSchema), confirmPickup);

