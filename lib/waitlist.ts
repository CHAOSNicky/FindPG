import "server-only";
import { db } from "./db";

export type WaitRow = { id: string; phone: string; area: string; place: string; created_at: string; notified_at: string | null; max_rent?: number | null; sharing?: string };

/** Waitlist entries, newest first, and how many are waiting per main area. Ready is false until waitlist.sql has run. */
export async function waitlist(limit = 300): Promise<{ ready: boolean; rows: WaitRow[]; byArea: Map<string, number> }> {
  const byArea = new Map<string, number>();
  const q = (cols: string) => db().from("waitlist").select(cols).order("created_at", { ascending: false }).limit(5000);
  let res = await q("id,phone,area,place,created_at,notified_at,max_rent,sharing");
  if (res.error) res = await q("id,phone,area,place,created_at,notified_at");
  const { data, error } = res;
  if (error) return { ready: false, rows: [], byArea };
  const rows = (data ?? []) as unknown as WaitRow[];
  for (const r of rows) if (!r.notified_at) byArea.set(r.area, (byArea.get(r.area) ?? 0) + 1);
  return { ready: true, rows: rows.slice(0, limit), byArea };
}

/** People waiting (not yet messaged) in one main area. 0 if the table isn't set up. */
export async function waitingIn(area: string): Promise<number> {
  const { count, error } = await db().from("waitlist").select("id", { count: "exact", head: true }).eq("area", area).is("notified_at", null);
  return error ? 0 : count ?? 0;
}
