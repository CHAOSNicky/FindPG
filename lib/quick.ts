import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { env } from "./env";
import { db } from "./db";
import { SITE_URL } from "./site";
import { pgById, type PgRow } from "./listings";

const key = () => new TextEncoder().encode(env.sessionSecret());
const DAYS = 45;

/**
 * A link an owner can open without logging in, only to change free beds for one PG.
 * It stops working after 45 days, or as soon as the owner changes their password.
 */
export async function quickLink(pg: Pick<PgRow, "id" | "manager_id">): Promise<string | null> {
  const { data } = await db().from("managers").select("session_version,disabled").eq("id", pg.manager_id).maybeSingle();
  if (!data || data.disabled) return null;
  const t = await new SignJWT({ purpose: "beds", pg: pg.id, v: data.session_version })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${DAYS}d`)
    .sign(key());
  return `${SITE_URL}/beds/${t}`;
}

/** The PG a quick link is for, or null if the link is wrong, old or no longer allowed. */
export async function pgForQuickToken(token: unknown): Promise<PgRow | null> {
  if (typeof token !== "string" || token.length > 600) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (payload.purpose !== "beds" || typeof payload.pg !== "string") return null;
    const pg = await pgById(payload.pg);
    if (!pg) return null;
    const { data } = await db().from("managers").select("session_version,disabled").eq("id", pg.manager_id).maybeSingle();
    if (!data || data.disabled || data.session_version !== payload.v) return null;
    return pg;
  } catch {
    return null;
  }
}
