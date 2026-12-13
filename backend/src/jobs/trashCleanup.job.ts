import { cleanupDeletedAssets } from '../modules/assets/asset.service.js';
import { cleanupExpiredDrafts } from '../modules/invoices/invoice.service.js';
import { logger } from '../config/logger.js';

export function startTrashCleanup() {
  let running: Promise<void> | undefined;
  const run = () => {
    if (running) return;
    running = (async () => {
      await cleanupExpiredDrafts();
      await cleanupDeletedAssets();
    })().catch(() => { logger.error('Trash cleanup failed'); }).finally(() => { running = undefined; });
  };
  const timer = setInterval(run, 15 * 60_000);
  timer.unref();
  run();
  return async () => {
    clearInterval(timer);
    await running;
  };
}
