import type { StockItem } from '../mock/types';
import { delay, newId, readDb, saveDb } from './db';

/**
 * All stock operations are ownership-checked: a pharmacy user may only
 * touch rows whose pharmacy.ownerUserId === the logged-in user id.
 * The caller passes the acting userId; we never trust a client-sent pharmacyId.
 */

function assertOwner(db: ReturnType<typeof readDb>, pharmacyId: string, userId: string): void {
  const pharmacy = db.pharmacies.find((p) => p.id === pharmacyId);
  if (!pharmacy) throw new Error('errors.notFound');
  if (pharmacy.ownerUserId !== userId) throw new Error('errors.forbidden');
}

export async function getMyStock(userId: string): Promise<StockItem[]> {
  await delay();
  const db = readDb();
  const pharmacy = db.pharmacies.find((p) => p.ownerUserId === userId);
  if (!pharmacy) throw new Error('errors.forbidden');
  return db.stock.filter((s) => s.pharmacyId === pharmacy.id);
}

export async function addStock(
  userId: string,
  medicineId: string,
  price: number,
  quantity: number
): Promise<StockItem> {
  await delay();
  const db = readDb();
  const pharmacy = db.pharmacies.find((p) => p.ownerUserId === userId);
  if (!pharmacy) throw new Error('errors.forbidden');
  assertOwner(db, pharmacy.id, userId);

  if (price < 0 || quantity < 0) throw new Error('validation.required');

  const existing = db.stock.find(
    (s) => s.pharmacyId === pharmacy.id && s.medicineId === medicineId
  );
  if (existing) throw new Error('errors.generic'); // unique (pharmacy, medicine)

  const item: StockItem = {
    id: newId(),
    pharmacyId: pharmacy.id,
    medicineId,
    price,
    quantity,
    updatedAt: new Date().toISOString(),
  };
  db.stock.push(item);
  saveDb(db);
  return item;
}

export async function updateStock(
  userId: string,
  stockId: string,
  price: number,
  quantity: number
): Promise<StockItem> {
  await delay();
  const db = readDb();
  const item = db.stock.find((s) => s.id === stockId);
  if (!item) throw new Error('errors.notFound');
  assertOwner(db, item.pharmacyId, userId); // pharmacy can only edit its own rows

  if (price < 0 || quantity < 0) throw new Error('validation.required');
  item.price = price;
  item.quantity = quantity;
  item.updatedAt = new Date().toISOString();
  saveDb(db);
  return item;
}

export async function deleteStock(userId: string, stockId: string): Promise<void> {
  await delay();
  const db = readDb();
  const item = db.stock.find((s) => s.id === stockId);
  if (!item) throw new Error('errors.notFound');
  assertOwner(db, item.pharmacyId, userId);
  db.stock = db.stock.filter((s) => s.id !== stockId);
  saveDb(db);
}
