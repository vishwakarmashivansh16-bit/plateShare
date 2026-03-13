import { pool } from '@/db/pool';
import type { DonationStatus } from '@/types/domain';

export type DonationRow = {
  id: string;
  listingId: string;
  restaurantId: string;
  status: DonationStatus;
  acceptedNgoUserId: string | null;
  createdAt: Date;
  acceptedAt: Date | null;
  completedAt: Date | null;
};

export async function createDonation(input: { id: string; listingId: string; restaurantId: string }) {
  await pool.execute(
    `INSERT INTO Donations (id, listingId, restaurantId, status)
     VALUES (:id, :listingId, :restaurantId, 'available')`,
    input,
  );
  return await getDonationById(input.id);
}

export async function getDonationById(id: string): Promise<DonationRow | null> {
  const [rows] = await pool.execute(
    `SELECT id, listingId, restaurantId, status, acceptedNgoUserId, createdAt, acceptedAt, completedAt
     FROM Donations WHERE id=:id LIMIT 1`,
    { id },
  );
  const r = (rows as any[])[0];
  return r ? mapRow(r) : null;
}

export async function listAvailableDonationsNearby(params: { lat: number; lng: number; radiusKm: number; limit: number }) {
  const { lat, lng, radiusKm, limit } = params;
  const latDelta = radiusKm / 111.0;
  const lngDelta = radiusKm / (111.0 * Math.cos((lat * Math.PI) / 180));

  const [rows] = await pool.execute(
    `SELECT
       d.id, d.listingId, d.restaurantId, d.status, d.acceptedNgoUserId, d.createdAt, d.acceptedAt, d.completedAt,
       f.lat, f.lng,
       (6371 * acos(
         cos(radians(:lat)) * cos(radians(f.lat)) * cos(radians(f.lng) - radians(:lng)) +
         sin(radians(:lat)) * sin(radians(f.lat))
       )) AS distanceKm
     FROM Donations d
     JOIN FoodListings f ON f.id = d.listingId
     WHERE d.status='available'
       AND f.lat BETWEEN :minLat AND :maxLat
       AND f.lng BETWEEN :minLng AND :maxLng
     HAVING distanceKm <= :radiusKm
     ORDER BY distanceKm ASC, d.createdAt DESC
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

  return (rows as any[]).map((r) => ({ donation: mapRow(r), distanceKm: Number(r.distanceKm) }));
}

export async function acceptDonation(donationId: string, ngoUserId: string) {
  const [res] = await pool.execute(
    `UPDATE Donations
     SET status='accepted', acceptedNgoUserId=:ngoUserId, acceptedAt=UTC_TIMESTAMP()
     WHERE id=:donationId AND status='available'`,
    { donationId, ngoUserId },
  );
  return (res as any).affectedRows as number;
}

export async function completeDonation(donationId: string, ngoUserId: string) {
  const [res] = await pool.execute(
    `UPDATE Donations
     SET status='completed', completedAt=UTC_TIMESTAMP()
     WHERE id=:donationId AND status='accepted' AND acceptedNgoUserId=:ngoUserId`,
    { donationId, ngoUserId },
  );
  return (res as any).affectedRows as number;
}

export async function listDonationsForNgo(ngoUserId: string) {
  const [rows] = await pool.execute(
    `SELECT id, listingId, restaurantId, status, acceptedNgoUserId, createdAt, acceptedAt, completedAt
     FROM Donations
     WHERE acceptedNgoUserId=:ngoUserId OR status='available'
     ORDER BY createdAt DESC`,
    { ngoUserId },
  );
  return (rows as any[]).map(mapRow);
}

function mapRow(r: any): DonationRow {
  return {
    id: String(r.id),
    listingId: String(r.listingId),
    restaurantId: String(r.restaurantId),
    status: r.status as DonationStatus,
    acceptedNgoUserId: r.acceptedNgoUserId ? String(r.acceptedNgoUserId) : null,
    createdAt: new Date(r.createdAt),
    acceptedAt: r.acceptedAt ? new Date(r.acceptedAt) : null,
    completedAt: r.completedAt ? new Date(r.completedAt) : null,
  };
}

