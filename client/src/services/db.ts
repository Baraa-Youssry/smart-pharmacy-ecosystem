import type { DbState } from '../mock/types';
import { buildSeedDb } from '../mock/seed';

const DB_KEY = 'smart-pharmacy-db-v1';
const TOKEN_KEY = 'smart-pharmacy-token';

/** Simulates network latency so loading states are visible in the demo. */
export function delay(ms = 300): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Reads the mock DB from localStorage, seeding it on first load. */
export function readDb(): DbState {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) return reseed();
  try {
    return JSON.parse(raw) as DbState;
  } catch {
    // Corrupted data → reseed instead of crashing.
    return reseed();
  }
}

function reseed(): DbState {
  const fresh = buildSeedDb();
  localStorage.setItem(DB_KEY, JSON.stringify(fresh));
  return fresh;
}

/** Writes the whole mock DB back to localStorage. */
export function saveDb(db: DbState): void {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

export function clearDb(): void {
  localStorage.removeItem(DB_KEY);
}

// ----- fake token (demo only: the token is just the user id) -----
export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(userId: string): void {
  localStorage.setItem(TOKEN_KEY, userId);
}

export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

/** Generates a simple unique id without extra libraries. */
export function newId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
