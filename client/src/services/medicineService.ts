import type { Medicine, Pharmacy, StockItem } from '../mock/types';
import { haversineKm } from '../lib/haversine';
import { delay, readDb } from './db';

/** Search medicines by query (Arabic or English) and optional category. */
export async function searchMedicines(q: string, category: string): Promise<Medicine[]> {
  await delay();
  const db = readDb();
  const needle = q.trim().toLowerCase();
  return db.medicines.filter((m) => {
    const matchesQ =
      needle === '' ||
      m.nameAr.includes(q.trim()) ||
      m.nameEn.toLowerCase().includes(needle) ||
      m.activeIngredient.toLowerCase().includes(needle);
    const matchesCat =
      category === '' ||
      m.categoryEn === category ||
      m.categoryAr === category;
    return matchesQ && matchesCat;
  });
}

export async function getMedicine(id: string): Promise<Medicine | null> {
  await delay(150);
  const db = readDb();
  return db.medicines.find((m) => m.id === id) ?? null;
}

export interface AvailabilityRow {
  pharmacy: Pharmacy;
  price: number;
  quantity: number;
  distanceKm: number;
}

/**
 * Pharmacies that stock the medicine, with distance from (lat, lng),
 * sorted nearest first. Quantities of 0 are included so the UI can
 * show "out of stock".
 */
export async function getAvailability(
  medicineId: string,
  lat: number,
  lng: number
): Promise<AvailabilityRow[]> {
  await delay();
  const db = readDb();
  const rows: AvailabilityRow[] = [];
  for (const s of db.stock) {
    if (s.medicineId !== medicineId) continue;
    const pharmacy = db.pharmacies.find((p) => p.id === s.pharmacyId);
    if (!pharmacy) continue;
    rows.push({
      pharmacy,
      price: s.price,
      quantity: s.quantity,
      distanceKm: Number(haversineKm(lat, lng, pharmacy.lat, pharmacy.lng).toFixed(2)),
    });
  }
  rows.sort((a, b) => a.distanceKm - b.distanceKm);
  return rows;
}

/** Distinct category list for the search filter. */
export async function getCategories(): Promise<string[]> {
  await delay(150);
  const db = readDb();
  return [...new Set(db.medicines.map((m) => m.categoryEn))].sort();
}

export interface MedicineSummary {
  /** Lowest in-stock price across pharmacies, null if none carry it. */
  minPrice: number | null;
  /** Number of pharmacies with quantity > 0. */
  nearbyCount: number;
}

/** Batch summary for cards: min price + how many pharmacies stock each medicine. */
export async function getMedicineSummaries(ids: string[]): Promise<Record<string, MedicineSummary>> {
  await delay(100);
  const db = readDb();
  const out: Record<string, MedicineSummary> = {};
  for (const id of ids) {
    const rows = db.stock.filter((s) => s.medicineId === id && s.quantity > 0);
    const prices = rows.map((s) => s.price);
    out[id] = {
      minPrice: prices.length ? Math.min(...prices) : null,
      nearbyCount: rows.length,
    };
  }
  return out;
}

/** Exposed for tests/demos: raw stock lookup. */
export async function getStockForPharmacy(pharmacyId: string): Promise<StockItem[]> {
  await delay(150);
  const db = readDb();
  return db.stock.filter((s) => s.pharmacyId === pharmacyId);
}
