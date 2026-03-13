import { pool } from '@/db/pool';

export async function getImpactStats() {
  const [rowsMeals] = await pool.execute(
    `SELECT COUNT(*) AS mealsSaved
     FROM Reservations
     WHERE status='completed'`,
  );
  const mealsSaved = Number((rowsMeals as any[])[0]?.mealsSaved ?? 0);

  const [rowsQty] = await pool.execute(
    `SELECT COALESCE(SUM(quantityReserved), 0) AS wasteReducedUnits
     FROM Reservations
     WHERE status='completed'`,
  );
  const wasteReducedUnits = Number((rowsQty as any[])[0]?.wasteReducedUnits ?? 0);

  return { mealsSaved, wasteReducedUnits };
}

