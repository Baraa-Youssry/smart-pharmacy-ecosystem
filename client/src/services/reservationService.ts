import type { Reservation, ReservationStatus } from '../mock/types';
import { delay, newId, readDb, saveDb } from './db';

/**
 * Reservation business rules (easy to explain in the presentation):
 * 1. unit_price is SNAPSHOTTED from stock when the reservation is created,
 *    so later price changes never alter an old reservation.
 * 2. Creating a reservation DECREMENTS stock only if quantity > 0.
 *    JS runs single-threaded, so check-then-decrement in one function
 *    is atomic (two users cannot both take the last item).
 * 3. Pharmacy confirms/rejects; patient cancels.
 * 4. Rejecting or cancelling a PENDING reservation RETURNS the quantity to stock.
 */

export async function createReservation(
  patientId: string,
  pharmacyId: string,
  medicineId: string,
  quantity: number
): Promise<Reservation> {
  await delay();
  if (quantity < 1) throw new Error('validation.required');
  const db = readDb();

  const stock = db.stock.find(
    (s) => s.pharmacyId === pharmacyId && s.medicineId === medicineId
  );
  if (!stock) throw new Error('errors.notFound');

  // Guard: never let quantity go below zero (race-safe in single-threaded JS).
  if (stock.quantity < quantity) {
    throw new Error('availability.outOfStock');
  }

  stock.quantity -= quantity;
  stock.updatedAt = new Date().toISOString();

  const reservation: Reservation = {
    id: newId(),
    patientId,
    pharmacyId,
    medicineId,
    quantity,
    unitPrice: stock.price, // snapshot at reservation time
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  db.reservations.push(reservation);
  saveDb(db);
  return reservation;
}

export async function getMyReservations(patientId: string): Promise<Reservation[]> {
  await delay();
  const db = readDb();
  return db.reservations
    .filter((r) => r.patientId === patientId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getIncomingReservations(userId: string): Promise<Reservation[]> {
  await delay();
  const db = readDb();
  const pharmacy = db.pharmacies.find((p) => p.ownerUserId === userId);
  if (!pharmacy) throw new Error('errors.forbidden');
  return db.reservations
    .filter((r) => r.pharmacyId === pharmacy.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function returnToStock(
  db: ReturnType<typeof readDb>,
  reservation: Reservation
): void {
  const stock = db.stock.find(
    (s) => s.pharmacyId === reservation.pharmacyId && s.medicineId === reservation.medicineId
  );
  // Put the units back only if the stock row still exists.
  if (stock) stock.quantity += reservation.quantity;
}

/**
 * Status changes:
 * - pharmacy: pending → confirmed | rejected
 * - patient:  pending → cancelled
 * Reject/cancel returns the reserved quantity to stock.
 */
export async function updateReservationStatus(
  actorUserId: string,
  reservationId: string,
  next: Extract<ReservationStatus, 'confirmed' | 'rejected' | 'cancelled'>
): Promise<Reservation> {
  await delay();
  const db = readDb();
  const r = db.reservations.find((x) => x.id === reservationId);
  if (!r) throw new Error('errors.notFound');
  if (r.status !== 'pending') throw new Error('errors.forbidden');

  const pharmacy = db.pharmacies.find((p) => p.id === r.pharmacyId);
  const isPharmacyActor = pharmacy?.ownerUserId === actorUserId;
  const isPatientActor = r.patientId === actorUserId;

  // Role check: only the pharmacy owner may confirm/reject,
  // only the patient may cancel.
  if (next === 'cancelled' && !isPatientActor) throw new Error('errors.forbidden');
  if ((next === 'confirmed' || next === 'rejected') && !isPharmacyActor) {
    throw new Error('errors.forbidden');
  }

  r.status = next;
  if (next === 'rejected' || next === 'cancelled') {
    returnToStock(db, r); // give the units back
  }
  saveDb(db);
  return r;
}
