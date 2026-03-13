import 'dotenv/config';
import { createApp } from './app';
import { env } from '@/config/env';
import { runSchema } from '@/db/migrate';
import { startExpiredListingDonationJob } from '@/jobs/expiredListingDonation.job';

async function main() {
  // Ensure schema exists (simple dev convenience)
  await runSchema();

  const app = createApp();
  app.listen(env.PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`PlateShare API listening on http://localhost:${env.PORT}`);
  });

  startExpiredListingDonationJob();
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});

