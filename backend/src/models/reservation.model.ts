import { pool } from '@/db/pool';
import type { ReservationStatus } from '@/types/domain';

export type ReservationRow = {
  id: string;
  listingId: string;
  userId: string;
  quantityReserved: number;
  status: ReservationStatus;
  qrToken: string;
  reservedAt: Date;
  readyAt: Date | null;
  completedAt: Date | null;
  cancelledAt: Date | null;
};

export async function createReservation(input: {
  id: string;
  listingId: string;
  userId: string;
  quantityReserved: number;
  qrToken: string;
}) {
  await pool.execute(
    `INSERT INTO Reservations (id, listingId, userId, quantityReserved, status, qrToken)
     VALUES (:id, :listingId, :userId, :quantityReserved, 'reserved', :qrToken)`,
    input,
  );
  return await getReservationById(input.id);
}

export async function getReservationById(id: string): Promise<ReservationRow | null> {
  const [rows] = await pool.execute(
    `SELECT id, listingId, userId, quantityReserved, status, qrToken, reservedAt, readyAt, completedAt, cancelledAt
     FROM Reservations WHERE id=:id LIMIT 1`,
    { id },
  );
  const r = (rows as any[])[0];
  return r ? mapRow(r) : null;
}

export async function listReservationsByUser(userId: string) {
  const [rows] = await pool.execute(
    `SELECT id, listingId, userId, quantityReserved, status, qrToken, reservedAt, readyAt, completedAt, cancelledAt
     FROM Reservations WHERE userId=:userId ORDER BY reservedAt DESC`,
    { userId },
  );
  return (rows as any[]).map(mapRow);
}

export async function confirmPickupByQr(qrToken: string) {
  // Step 1: move reserved -> ready (if not ready already)
  await pool.execute(
    `UPDATE Reservations
     SET status = CASE
       WHEN status='reserved' THEN 'ready'
       WHEN status='ready' THEN 'ready'
       ELSE status
     END,
     readyAt = CASE WHEN readyAt IS NULL THEN UTC_TIMESTAMP() ELSE readyAt END
     WHERE qrToken=:qrToken AND status IN ('reserved','ready')`,
    { qrToken },
  );

  // Step 2: move ready -> completed
  const [res] = await pool.execute(
    `UPDATE Reservations
     SET status='completed', completedAt=UTC_TIMESTAMP()
     WHERE qrToken=:qrToken AND status='ready'`,
    { qrToken },
  );
  return (res as any).affectedRows as number;
}

export async function findByQrToken(qrToken: string): Promise<ReservationRow | null> {
  const [rows] = await pool.execute(
    `SELECT id, listingId, userId, quantityReserved, status, qrToken, reservedAt, readyAt, completedAt, cancelledAt
     FROM Reservations WHERE qrToken=:qrToken LIMIT 1`,
    { qrToken },
  );
  const r = (rows as any[])[0];
  return r ? mapRow(r) : null;
}

function mapRow(r: any): ReservationRow {
  return {
    id: String(r.id),
    listingId: String(r.listingId),
    userId: String(r.userId),
    quantityReserved: Number(r.quantityReserved),
    status: r.status as ReservationStatus,
    qrToken: String(r.qrToken),
    reservedAt: new Date(r.reservedAt),
    readyAt: r.readyAt ? new Date(r.readyAt) : null,
    completedAt: r.completedAt ? new Date(r.completedAt) : null,
    cancelledAt: r.cancelledAt ? new Date(r.cancelledAt) : null,
  };
}

