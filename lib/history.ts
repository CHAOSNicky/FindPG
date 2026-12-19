import "server-only";
import { db } from "./db";

export type BedUpdate = { pg_id: string; kind: string; beds_free: number; created_at: string };

const KIND_LABEL: Record<string, string> = {
  change: "Changed free beds", same: "Confirmed beds are the same", full: "Marked all full",
  quick: "Updated from the one-tap link", edit: "Edited the PG",
};
export const kindLabel = (k: string) => KIND_LABEL[k] ?? "Updated";

/** Notes a bed update with the new total free beds. Best-effort: does nothing before history.sql has run. */
export async function logBeds(pgId: string, kind: keyof typeof KIND_LABEL) {
  try {
    const { data } = await db().from("vacancies").select("beds_free").eq("pg_id", pgId);
    const beds = (data ?? []).reduce((a, v) => a + (v.beds_free as number), 0);
    await db().from("bed_updates").insert({ pg_id: pgId, kind, beds_free: beds });
  } catch {
    // history is best-effort
  }
}

/** The last few updates for each of these PGs, newest first. */
export async function historyFor(pgIds: string[], perPg = 8): Promise<Map<string, BedUpdate[]>> {
  const out = new Map<string, BedUpdate[]>();
  if (!pgIds.length) return out;
  const { data, error } = await db().from("bed_updates").select("pg_id,kind,beds_free,created_at").in("pg_id", pgIds).order("created_at", { ascending: false }).limit(perPg * pgIds.length * 3);
  if (error) return out;
  for (const r of (data ?? []) as BedUpdate[]) {
    const list = out.get(r.pg_id) ?? [];
    if (list.length < perPg) list.push(r);
    out.set(r.pg_id, list);
  }
  return out;
}
