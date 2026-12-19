import "server-only";
import { db } from "./db";

export type ReportRow = { id: string; pg_id: string; reason: string; note: string; created_at: string; resolved_at: string | null; pg_name: string };

/** Listing reports for the admin page, open ones first. Ready is false until details.sql has run. */
export async function reportsList(): Promise<{ ready: boolean; rows: ReportRow[] }> {
  const { data, error } = await db().from("reports").select("id,pg_id,reason,note,created_at,resolved_at").order("created_at", { ascending: false }).limit(200);
  if (error) return { ready: false, rows: [] };
  const ids = [...new Set((data ?? []).map((r) => r.pg_id as string))];
  const names = new Map<string, string>();
  if (ids.length) {
    const { data: pgs } = await db().from("pgs").select("id,name").in("id", ids);
    for (const p of pgs ?? []) names.set(p.id, p.name);
  }
  const rows = (data ?? []).map((r) => ({ ...(r as Omit<ReportRow, "pg_name">), pg_name: names.get(r.pg_id) ?? "Removed PG" }));
  rows.sort((a, b) => Number(!!a.resolved_at) - Number(!!b.resolved_at));
  return { ready: true, rows };
}
