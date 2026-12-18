import "server-only";
import { headers } from "next/headers";
import { createHash, timingSafeEqual, randomInt } from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "./db";
import { env } from "./env";

const BCRYPT_COST = 12;

export const hashPassword = (pw: string) => bcrypt.hash(pw, BCRYPT_COST);
export const checkPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

/** Rules for a manager password. Returns an error message, or null if fine. */
export function passwordProblem(pw: string): string | null {
  if (pw.length < 8) return "Use at least 8 characters for the password.";
  if (pw.length > 72) return "Keep the password under 72 characters.";
  if (/^\d+$/.test(pw)) return "Use some letters too, not only numbers.";
  return null;
}

export function checkAdminPassword(pw: string): boolean {
  const a = createHash("sha256").update(pw).digest();
  const b = createHash("sha256").update(env.adminPassword()).digest();
  return timingSafeEqual(a, b);
}

/** A readable temporary password, like "kite-7342-rose". */
export function tempPassword(): string {
  const words = ["kite", "rose", "lamp", "moon", "tree", "boat", "star", "leaf", "rain", "sun", "lake", "bird"];
  const w = () => words[randomInt(words.length)];
  return `${w()}-${randomInt(1000, 10000)}-${w()}`;
}

/** Best-effort client IP (Vercel sets x-forwarded-for). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  const fwd = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || h.get("x-real-ip") || "unknown";
}

type Limit = { key: string; max: number; minutes: number };

/** True if any of the keys has too many failed attempts in its window. */
export async function isRateLimited(limits: Limit[]): Promise<boolean> {
  for (const l of limits) {
    const since = new Date(Date.now() - l.minutes * 60000).toISOString();
    const { count } = await db()
      .from("login_attempts")
      .select("id", { count: "exact", head: true })
      .eq("key", l.key)
      .eq("success", false)
      .gte("created_at", since);
    if ((count ?? 0) >= l.max) return true;
  }
  return false;
}

export async function recordAttempt(keys: string[], success: boolean) {
  await db().from("login_attempts").insert(keys.map((key) => ({ key, success })));
  // Housekeeping: drop rows older than 2 days now and then.
  if (Math.random() < 0.05) {
    await db().from("login_attempts").delete().lt("created_at", new Date(Date.now() - 2 * 86400000).toISOString());
  }
}

/** After a good login, forget earlier failures for that phone. */
export async function clearFailures(key: string) {
  await db().from("login_attempts").delete().eq("key", key).eq("success", false);
}
