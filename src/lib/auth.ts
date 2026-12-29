import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "./db";

const SESSION_COOKIE_NAME = "solene_session";

export interface AuthUser {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  role: "customer" | "admin";
  default_address: string;
  default_city: string;
  default_postal_code: string;
}

export function createSession(userId: number): { token: string; expiresAt: string } {
  const db = getDb();
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  db.prepare("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)").run(
    token,
    userId,
    expires
  );
  return { token, expiresAt: expires };
}

export function deleteSession(token: string) {
  const db = getDb();
  db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const db = getDb();
    const row = db
      .prepare(
        `SELECT u.id, u.full_name, u.email, u.phone, u.role, u.default_address, u.default_city, u.default_postal_code, s.expires_at
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token = ?`
      )
      .get(token) as (AuthUser & { expires_at: string }) | undefined;

    if (!row) return null;
    if (new Date(row.expires_at).getTime() < Date.now()) {
      db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
      return null;
    }

    return {
      id: row.id,
      full_name: row.full_name,
      email: row.email,
      phone: row.phone,
      role: row.role,
      default_address: row.default_address,
      default_city: row.default_city,
      default_postal_code: row.default_postal_code,
    };
  } catch {
    return null;
  }
}

export { SESSION_COOKIE_NAME };
