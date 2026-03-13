import { pool } from '@/db/pool';

export type RestaurantRow = {
  id: string;
  userId: string;
  displayName: string;
  phone: string | null;
  address: string;
  lat: number;
  lng: number;
  createdAt: Date;
  updatedAt: Date;
};

export async function createRestaurant(input: {
  id: string;
  userId: string;
  displayName: string;
  phone?: string | null;
  address: string;
  lat: number;
  lng: number;
}) {
  await pool.execute(
    `INSERT INTO Restaurants (id, userId, displayName, phone, address, lat, lng)
     VALUES (:id, :userId, :displayName, :phone, :address, :lat, :lng)`,
    { ...input, phone: input.phone ?? null },
  );
  return await getRestaurantById(input.id);
}

export async function getRestaurantByUserId(userId: string): Promise<RestaurantRow | null> {
  const [rows] = await pool.execute(
    `SELECT id, userId, displayName, phone, address, lat, lng, createdAt, updatedAt
     FROM Restaurants WHERE userId = :userId LIMIT 1`,
    { userId },
  );
  const r = (rows as any[])[0];
  return r ? mapRow(r) : null;
}

export async function getRestaurantById(id: string): Promise<RestaurantRow | null> {
  const [rows] = await pool.execute(
    `SELECT id, userId, displayName, phone, address, lat, lng, createdAt, updatedAt
     FROM Restaurants WHERE id = :id LIMIT 1`,
    { id },
  );
  const r = (rows as any[])[0];
  return r ? mapRow(r) : null;
}

function mapRow(r: any): RestaurantRow {
  return {
    id: String(r.id),
    userId: String(r.userId),
    displayName: String(r.displayName),
    phone: r.phone === null ? null : String(r.phone),
    address: String(r.address),
    lat: Number(r.lat),
    lng: Number(r.lng),
    createdAt: new Date(r.createdAt),
    updatedAt: new Date(r.updatedAt),
  };
}

