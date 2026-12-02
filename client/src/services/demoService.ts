import { clearDb, delay, removeToken } from './db';

/** Wipes localStorage so the demo starts from the original seed. */
export async function resetDemoData(): Promise<void> {
  await delay(200);
  clearDb();
  removeToken();
  // Next readDb() call reseeds automatically.
}
