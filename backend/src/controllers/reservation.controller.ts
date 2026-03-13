import type { RequestHandler } from 'express';
import { z } from 'zod';
import { decrementQuantityForReservation, getFoodListingById, markExpiredListings, setListingStatus } from '@/models/foodListing.model';
import { createReservation, listReservationsByUser, findByQrToken, confirmPickupByQr } from '@/models/reservation.model';
import { HttpError, assert } from '@/utils/http';
import { newId } from '@/utils/ids';
import { randomUUID } from 'node:crypto';

export const reserveSchema = z.object({
  listingId: z.string().min(5).max(60),
  quantity: z.number().int().min(1).max(10000),
});

export const confirmPickupSchema = z.object({
  qrToken: z.string().min(10).max(120),
});

export const reserve: RequestHandler = async (req, res, next) => {
  try {
    assert(req.auth?.role === 'user', 403, 'Only users can reserve food');
    await markExpiredListings();

    const body = req.body as z.infer<typeof reserveSchema>;
    const listing = await getFoodListingById(body.listingId);
    if (!listing) throw new HttpError(404, 'Listing not found');
    if (listing.status !== 'available') throw new HttpError(409, 'Listing not available');

    const affected = await decrementQuantityForReservation(listing.id, body.quantity);
    if (affected === 0) throw new HttpError(409, 'Insufficient quantity or listing unavailable');

    const reservationId = newId('res');
    const qrToken = `qr_${randomUUID().replaceAll('-', '')}`;
    const reservation = await createReservation({
      id: reservationId,
      listingId: listing.id,
      userId: req.auth.userId,
      quantityReserved: body.quantity,
      qrToken,
    });

    // If quantity is now 0, mark as reserved for simplicity.
    const updated = await getFoodListingById(listing.id);
    if (updated && updated.quantity <= 0) await setListingStatus(updated.id, 'reserved');

    res.status(201).json({ reservation: serializeReservation(reservation!) });
  } catch (e) {
    next(e);
  }
};

export const listMyReservations: RequestHandler = async (req, res, next) => {
  try {
    assert(req.auth?.role === 'user', 403, 'Only users can view reservations');
    const rows = await listReservationsByUser(req.auth.userId);
    res.json({ reservations: rows.map(serializeReservation) });
  } catch (e) {
    next(e);
  }
};

export const confirmPickup: RequestHandler = async (req, res, next) => {
  try {
    // In practice this would be a restaurant-scanned action. We allow restaurant + user for demo.
    assert(req.auth && (req.auth.role === 'restaurant' || req.auth.role === 'user'), 403, 'Forbidden');
    const body = req.body as z.infer<typeof confirmPickupSchema>;

    const existing = await findByQrToken(body.qrToken);
    if (!existing) throw new HttpError(404, 'Reservation not found for QR token');

    // First call marks "ready"; second call completes (simple two-step).
    const completedRows = await confirmPickupByQr(body.qrToken);
    const after = await findByQrToken(body.qrToken);
    res.json({
      ok: true,
      completed: completedRows > 0,
      reservation: after ? serializeReservation(after) : null,
    });
  } catch (e) {
    next(e);
  }
};

function serializeReservation(r: NonNullable<Awaited<ReturnType<typeof findByQrToken>>>) {
  return {
    id: r.id,
    listingId: r.listingId,
    userId: r.userId,
    quantityReserved: r.quantityReserved,
    status: r.status,
    qrToken: r.qrToken,
    reservedAt: r.reservedAt.toISOString(),
    readyAt: r.readyAt?.toISOString() ?? null,
    completedAt: r.completedAt?.toISOString() ?? null,
  };
}

