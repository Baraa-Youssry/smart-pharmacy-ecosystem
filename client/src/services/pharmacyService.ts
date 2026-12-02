import type { Pharmacy } from '../mock/types';
import { delay, readDb } from './db';

/** Returns { pharmacyId: display name } for building readable lists. */
export async function getPharmacyNames(): Promise<Record<string, string>> {
  await delay(100);
  const db = readDb();
  const map: Record<string, string> = {};
  for (const p of db.pharmacies) map[p.id] = p.nameEn;
  return map;
}

export async function getPharmacy(id: string): Promise<Pharmacy | null> {
  await delay(100);
  const db = readDb();
  return db.pharmacies.find((p) => p.id === id) ?? null;
}
