import type { Role, User } from '../mock/types';
import { DEMO_PASSWORD } from '../mock/seed';
import { delay, getToken, readDb, removeToken, saveDb, setToken, newId } from './db';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

function toPublic(u: User): PublicUser {
  return { id: u.id, name: u.name, email: u.email, role: u.role };
}

/** Registers a new patient or pharmacy. Email must be unique. */
export async function register(
  name: string,
  email: string,
  password: string,
  role: Role
): Promise<PublicUser> {
  await delay();
  const db = readDb();
  const normalized = email.trim().toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === normalized)) {
    throw new Error('auth.emailExists');
  }
  const user: User = {
    id: newId(),
    name: name.trim(),
    email: normalized,
    password, // DEMO ONLY — a real API must hash this server-side (bcryptjs).
    role,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  saveDb(db);
  setToken(user.id);
  return toPublic(user);
}

/** Logs in with email + password (plain comparison — demo only). */
export async function login(email: string, password: string): Promise<PublicUser> {
  await delay();
  const db = readDb();
  const normalized = email.trim().toLowerCase();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === normalized && u.password === password
  );
  if (!user) throw new Error('auth.invalidCredentials');
  setToken(user.id);
  return toPublic(user);
}

/** Reads the current user from the fake token, or null. */
export async function getMe(): Promise<PublicUser | null> {
  await delay(150);
  const token = getToken();
  if (!token) return null;
  const db = readDb();
  const user = db.users.find((u) => u.id === token);
  return user ? toPublic(user) : null;
}

export async function logout(): Promise<void> {
  await delay(100);
  removeToken();
}

/** Password check helper shared by register form validation. */
export const MIN_PASSWORD = 6;

/** Exported for the register-page demo notice. */
export const DEMO_PASSWORD_HINT = DEMO_PASSWORD;
