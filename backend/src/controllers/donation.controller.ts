import type { RequestHandler } from 'express';
import { z } from 'zod';
import { listAvailableDonationsNearby, acceptDonation, completeDonation } from '@/models/donation.model';
import { getFoodListingById } from '@/models/foodListing.model';
import { HttpError, assert } from '@/utils/http';

export const donationsQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radiusKm: z.coerce.number().min(0.2).max(50).default(5),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const acceptDonationSchema = z.object({
  donationId: z.string().min(5).max(60),
});

export const completeDonationSchema = z.object({
  donationId: z.string().min(5).max(60),
});

export const getDonations: RequestHandler = async (req, res, next) => {
  try {
    assert(req.auth?.role === 'ngo', 403, 'Only NGOs can view donations');
    const q = req.query as any as z.infer<typeof donationsQuerySchema>;
    const rows = await listAvailableDonationsNearby({ lat: q.lat, lng: q.lng, radiusKm: q.radiusKm, limit: q.limit });

    const enriched = await Promise.all(
      rows.map(async (x) => {
        const listing = await getFoodListingById(x.donation.listingId);
        return {
          donation: {
            id: x.donation.id,
            listingId: x.donation.listingId,
            restaurantId: x.donation.restaurantId,
            status: x.donation.status,
            createdAt: x.donation.createdAt.toISOString(),
          },
          listing: listing
            ? {
                foodName: listing.foodName,
                quantity: listing.quantity,
                expiryTime: listing.expiryTime.toISOString(),
                restaurantLocation: { address: listing.restaurantAddress, lat: listing.lat, lng: listing.lng },
              }
            : null,
          distanceKm: x.distanceKm,
        };
      }),
    );

    res.json({ results: enriched });
  } catch (e) {
    next(e);
  }
};

export const acceptPickupRequest: RequestHandler = async (req, res, next) => {
  try {
    assert(req.auth?.role === 'ngo', 403, 'Only NGOs can accept donations');
    const body = req.body as z.infer<typeof acceptDonationSchema>;
    const affected = await acceptDonation(body.donationId, req.auth.userId);
    if (affected === 0) throw new HttpError(409, 'Donation not available');
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
};

export const markDonationComplete: RequestHandler = async (req, res, next) => {
  try {
    assert(req.auth?.role === 'ngo', 403, 'Only NGOs can complete donations');
    const body = req.body as z.infer<typeof completeDonationSchema>;
    const affected = await completeDonation(body.donationId, req.auth.userId);
    if (affected === 0) throw new HttpError(409, 'Donation not in accepted state');
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
};

