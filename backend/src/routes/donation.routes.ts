import { Router } from 'express';
import { requireAuth, requireRole } from '@/middleware/auth';
import { validateBody, validateQuery } from '@/utils/validate';
import { acceptDonationSchema, acceptPickupRequest, donationsQuerySchema, getDonations, markDonationComplete, completeDonationSchema } from '@/controllers/donation.controller';

export const donationRoutes = Router();

donationRoutes.get('/donations', requireAuth, requireRole('ngo'), validateQuery(donationsQuerySchema), getDonations);
donationRoutes.post('/donations/accept', requireAuth, requireRole('ngo'), validateBody(acceptDonationSchema), acceptPickupRequest);
donationRoutes.post('/donations/complete', requireAuth, requireRole('ngo'), validateBody(completeDonationSchema), markDonationComplete);

