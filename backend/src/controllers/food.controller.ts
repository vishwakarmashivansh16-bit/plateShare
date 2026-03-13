import type { RequestHandler } from 'express';
import { z } from 'zod';
import { createFoodListing, deleteFoodListing, getFoodListingById, listNearbyFood, markExpiredListings } from '@/models/foodListing.model';
import { getRestaurantByUserId } from '@/models/restaurant.model';
import { HttpError, assert } from '@/utils/http';
import { newId } from '@/utils/ids';

export const addFoodSchema = z.object({
  foodName: z.string().min(2).max(160),
  quantity: z.number().int().min(1).max(10000),
  price: z.number().min(0).max(100000),
  expiryTime: z.string().datetime(),
  restaurantLocation: z.object({
    address: z.string().min(5).max(240),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
});

export const nearbyQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radiusKm: z.coerce.number().min(0.2).max(50).default(5),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const addFood: RequestHandler = async (req, res, next) => {
  try {
    assert(req.auth?.role === 'restaurant', 403, 'Only restaurants can add listings');
    const body = req.body as z.infer<typeof addFoodSchema>;

    const restaurant = await getRestaurantByUserId(req.auth.userId);
    if (!restaurant) throw new HttpError(400, 'Restaurant profile not found');

    const id = newId('food');
    const created = await createFoodListing({
      id,
      restaurantId: restaurant.id,
      foodName: body.foodName,
      quantity: body.quantity,
      price: body.price,
      expiryTime: body.expiryTime,
      restaurantAddress: body.restaurantLocation.address,
      lat: body.restaurantLocation.lat,
      lng: body.restaurantLocation.lng,
    });

    res.status(201).json({ listing: serializeListing(created!) });
  } catch (e) {
    next(e);
  }
};

export const getNearby: RequestHandler = async (req, res, next) => {
  try {
    await markExpiredListings();
    const q = req.query as any as z.infer<typeof nearbyQuerySchema>;
    const rows = await listNearbyFood({ lat: q.lat, lng: q.lng, radiusKm: q.radiusKm, limit: q.limit });
    res.json({
      results: rows.map((x) => ({ listing: serializeListing(x.listing), distanceKm: x.distanceKm })),
    });
  } catch (e) {
    next(e);
  }
};

export const getFoodById: RequestHandler = async (req, res, next) => {
  try {
    await markExpiredListings();
    const id = req.params.id;
    const listing = await getFoodListingById(id);
    if (!listing) throw new HttpError(404, 'Listing not found');
    res.json({ listing: serializeListing(listing) });
  } catch (e) {
    next(e);
  }
};

export const deleteFood: RequestHandler = async (req, res, next) => {
  try {
    assert(req.auth?.role === 'restaurant', 403, 'Only restaurants can delete listings');
    const restaurant = await getRestaurantByUserId(req.auth.userId);
    if (!restaurant) throw new HttpError(400, 'Restaurant profile not found');
    const id = req.params.id;
    const affected = await deleteFoodListing(id, restaurant.id);
    if (affected === 0) throw new HttpError(404, 'Listing not found (or not yours)');
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
};

function serializeListing(l: Awaited<ReturnType<typeof getFoodListingById>> extends infer T ? NonNullable<T> : never) {
  return {
    id: l.id,
    restaurantId: l.restaurantId,
    foodName: l.foodName,
    quantity: l.quantity,
    price: l.price,
    expiryTime: l.expiryTime.toISOString(),
    restaurantLocation: {
      address: l.restaurantAddress,
      lat: l.lat,
      lng: l.lng,
    },
    status: l.status,
    createdAt: l.createdAt.toISOString(),
  };
}

