import { pool } from '@/db/pool';
import type { ListingStatus } from '@/types/domain';

export type FoodListingRow = {
  id: string;
  restaurantId: string;
  foodName: string;
  quantity: number;
  price: number;
  expiryTime: Date;
  restaurantAddress: string;
  lat: number;
  lng: number;
  status: ListingStatus;
  createdAt: Date;
  updatedAt: Date;
};

export async function createFoodListing(input: {
  id: string;
  restaurantId: string;
  foodName: string;
  quantity: number;
  price: number;
  expiryTime: string; // ISO
  restaurantAddress: string;
  lat: number;
  lng: number;
}) {
  await pool.execute(
    `INSERT INTO FoodListings
     (id, restaurantId, foodName, quantity, price, expiryTime, restaurantAddress, lat, lng, status)
     VALUES
     (:id, :restaurantId, :foodName, :quantity, :price, :expiryTime, :restaurantAddress, :lat, :lng, 'available')`,
    input,
  );
  return await getFoodListingById(input.id);
}

export async function getFoodListingById(id: string): Promise<FoodListingRow | null> {
  const [rows] = await pool.execute(
    `SELECT id, restaurantId, foodName, quantity, price, expiryTime, restaurantAddress, lat, lng, status, createdAt, updatedAt
     FROM FoodListings WHERE id = :id LIMIT 1`,
    { id },
  );
  const r = (rows as any[])[0];
  return r ? mapRow(r) : null;
}

export async function deleteFoodListing(id: string, restaurantId: string) {
  const [res] = await pool.execute(
    `DELETE FROM FoodListings WHERE id = :id AND restaurantId = :restaurantId`,
    { id, restaurantId },
  );
  return (res as any).affectedRows as number;
}

export async function markExpiredListings() {
  await pool.execute(
    `UPDATE FoodListings
     SET status='expired'
     WHERE status IN ('available','reserved') AND expiryTime <= UTC_TIMESTAMP()`,
  );
}

export async function listNearbyFood(params: { lat: number; lng: number; radiusKm: number; limit: number }) {
  // Uses a bounding box to limit scan + Haversine in SQL for accuracy.
  const { lat, lng, radiusKm, limit } = params;
  const latDelta = radiusKm / 111.0;
  const lngDelta = radiusKm / (111.0 * Math.cos((lat * Math.PI) / 180));

  const [rows] = await pool.execute(
    `SELECT
       f.id, f.restaurantId, f.foodName, f.quantity, f.price, f.expiryTime, f.restaurantAddress, f.lat, f.lng, f.status, f.createdAt, f.updatedAt,
       (6371 * acos(
         cos(radians(:lat)) * cos(radians(f.lat)) * cos(radians(f.lng) - radians(:lng)) +
         sin(radians(:lat)) * sin(radians(f.lat))
       )) AS distanceKm
     FROM FoodListings f
     WHERE f.status='available'
       AND f.expiryTime > UTC_TIMESTAMP()
       AND f.lat BETWEEN :minLat AND :maxLat
       AND f.lng BETWEEN :minLng AND :maxLng
     HAVING distanceKm <= :radiusKm
     ORDER BY distanceKm ASC, f.expiryTime ASC
     LIMIT :limit`,
    {
      lat,
      lng,
      radiusKm,
      limit,
      minLat: lat - latDelta,
      maxLat: lat + latDelta,
      minLng: lng - lngDelta,
      maxLng: lng + lngDelta,
    },
  );

  return (rows as any[]).map((r) => ({ listing: mapRow(r), distanceKm: Number(r.distanceKm) }));
}

export async function decrementQuantityForReservation(listingId: string, qty: number) {
  const [res] = await pool.execute(
    `UPDATE FoodListings
     SET quantity = quantity - :qty,
         status = CASE WHEN quantity - :qty <= 0 THEN 'reserved' ELSE status END
     WHERE id = :listingId AND status='available' AND expiryTime > UTC_TIMESTAMP() AND quantity >= :qty`,
    { listingId, qty },
  );
  return (res as any).affectedRows as number;
}

export async function setListingStatus(id: string, status: ListingStatus) {
  await pool.execute(`UPDATE FoodListings SET status=:status WHERE id=:id`, { id, status });
}

function mapRow(r: any): FoodListingRow {
  return {
    id: String(r.id),
    restaurantId: String(r.restaurantId),
    foodName: String(r.foodName),
    quantity: Number(r.quantity),
    price: Number(r.price),
    expiryTime: new Date(r.expiryTime),
    restaurantAddress: String(r.restaurantAddress),
    lat: Number(r.lat),
    lng: Number(r.lng),
    status: r.status as ListingStatus,
    createdAt: new Date(r.createdAt),
    updatedAt: new Date(r.updatedAt),
  };
}

