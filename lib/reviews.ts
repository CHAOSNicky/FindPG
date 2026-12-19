import "server-only";
import { createHmac } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { db } from "./db";
import { env } from "./env";

export type Review = { id: string; pg_id: string; name: string; stars: number; comment: string; created_at: string };
export type Rating = { avg: number; count: number };

export const REVIEW_LIMITS = { name: [2, 40], comment: [3, 600] } as const;
/** One review per browser a day, and a few per internet connection (people in one PG share its Wi-Fi). */
export const PER_DEVICE_PER_DAY = 1;
export const PER_IP_PER_DAY = 3;
/** The form must be open at least this long before it's sent: bots post instantly. */
const MIN_FILL_MS = 3000;
const TOKEN_HOURS = 6;

/** Reviews can't break a page: if the reviews table isn't there yet, act as if there are none. */
function missingTable(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  return err.code === "42P01" || err.code === "PGRST205" || /schema cache|does not exist/i.test(err.message ?? "");
}

export async function reviewsFor(pgId: string, limit = 50): Promise<{ list: Review[]; rating: Rating; ready: boolean }> {
  const { data, error } = await db()
    .from("reviews")
    .select("id,pg_id,name,stars,comment,created_at")
    .eq("pg_id", pgId)
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) {
    if (missingTable(error)) return { list: [], rating: { avg: 0, count: 0 }, ready: false };
    throw error;
  }
  const all = (data ?? []) as Review[];
  return { list: all.slice(0, limit), rating: summarise(all.map((r) => r.stars)), ready: true };
}

/** Average stars and count for each PG, for the cards. */
export async function ratingsFor(pgIds: string[]): Promise<Map<string, Rating>> {
  const out = new Map<string, Rating>();
  if (!pgIds.length) return out;
  const { data, error } = await db().from("reviews").select("pg_id,stars").in("pg_id", pgIds).limit(50000);
  if (error) {
    if (missingTable(error)) return out;
    throw error;
  }
  const byPg = new Map<string, number[]>();
  for (const r of (data ?? []) as { pg_id: string; stars: number }[]) {
    const l = byPg.get(r.pg_id) ?? [];
    l.push(r.stars);
    byPg.set(r.pg_id, l);
  }
  for (const [id, stars] of byPg) out.set(id, summarise(stars));
  return out;
}

export async function recentReviews(limit = 200): Promise<(Review & { pg_name: string })[]> {
  const { data, error } = await db()
    .from("reviews")
    .select("id,pg_id,name,stars,comment,created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) {
    if (missingTable(error)) return [];
    throw error;
  }
  const list = (data ?? []) as Review[];
  const ids = [...new Set(list.map((r) => r.pg_id))];
  const names = new Map<string, string>();
  if (ids.length) {
    const { data: pgs } = await db().from("pgs").select("id,name").in("id", ids);
    for (const p of (pgs ?? []) as { id: string; name: string }[]) names.set(p.id, p.name);
  }
  return list.map((r) => ({ ...r, pg_name: names.get(r.pg_id) ?? "Removed PG" }));
}

function summarise(stars: number[]): Rating {
  if (!stars.length) return { avg: 0, count: 0 };
  return { avg: Math.round((stars.reduce((a, b) => a + b, 0) / stars.length) * 10) / 10, count: stars.length };
}

export function ipHash(ip: string): string {
  return createHmac("sha256", env.sessionSecret()).update(`review-ip:${ip}`).digest("hex");
}

// ---------- Robot check ----------

const key = () => new TextEncoder().encode(env.sessionSecret());

/** A signed token put in the form when the page is drawn, so a post must come from a real page view. */
export async function formToken(pgId: string): Promise<string> {
  return new SignJWT({ purpose: "review", pg: pgId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${TOKEN_HOURS}h`)
    .sign(key());
}

export async function checkFormToken(token: unknown, pgId: string): Promise<"ok" | "fast" | "bad"> {
  if (typeof token !== "string" || !token) return "bad";
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (payload.purpose !== "review" || payload.pg !== pgId || typeof payload.iat !== "number") return "bad";
    return Date.now() - payload.iat * 1000 < MIN_FILL_MS ? "fast" : "ok";
  } catch {
    return "bad";
  }
}

export async function verifyTurnstile(response: unknown, ip: string): Promise<boolean> {
  const t = env.turnstile();
  if (!t) return true;
  if (typeof response !== "string" || !response) return false;
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: t.secret, response, remoteip: ip }),
      cache: "no-store",
    });
    const j = (await r.json()) as { success?: boolean };
    return j.success === true;
  } catch {
    return false;
  }
}
