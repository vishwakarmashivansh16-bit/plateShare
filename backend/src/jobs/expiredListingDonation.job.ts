import cron from 'node-cron';
import { env } from '@/config/env';
import { markExpiredListings } from '@/models/foodListing.model';
import { pool } from '@/db/pool';
import { createDonation } from '@/models/donation.model';
import { newId } from '@/utils/ids';

/**
 * If food expires without reservation, create Donation records for NGOs to claim.
 * In production you'd also push notifications (email/SMS/push) to NGOs within radius.
 */
export function startExpiredListingDonationJob() {
  cron.schedule(env.EXPIRED_LISTINGS_CRON, async () => {
    try {
      await markExpiredListings();

      // Create donation rows for expired listings that:
      // - have no reservation rows
      // - aren't already donated
      const [rows] = await pool.execute(
        `SELECT f.id AS listingId, f.restaurantId
         FROM FoodListings f
         LEFT JOIN Reservations r ON r.listingId = f.id
         LEFT JOIN Donations d ON d.listingId = f.id
         WHERE f.status='expired'
           AND r.id IS NULL
           AND d.id IS NULL
         LIMIT 50`,
      );

      for (const row of rows as any[]) {
        await createDonation({
          id: newId('don'),
          listingId: String(row.listingId),
          restaurantId: String(row.restaurantId),
        });
        await pool.execute(`UPDATE FoodListings SET status='donated' WHERE id=:id`, { id: String(row.listingId) });
      }
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('[expiredListingDonationJob] error', e);
    }
  });
}

