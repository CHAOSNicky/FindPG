import "server-only";
import { db } from "./db";
import { istDay } from "./format";
import { mainLabel } from "./areas";

/** Counts one search (an area, place or typed search the visitor settled on). Best-effort. */
export async function countSearch(area: string, place: string, query: string, empty: boolean) {
  await db().rpc("count_search", { p_day: istDay(), p_area: area, p_place: place, p_query: query, p_empty: empty });
}

export type DemandRow = { key: string; searches: number; empty: number };

/** Searches in the last 30 days, by area (with place) and by typed words. Ready is false until details.sql has run. */
export async function demand(): Promise<{ ready: boolean; areas: DemandRow[]; queries: DemandRow[] }> {
  const since = istDay(new Date(Date.now() - 30 * 86400000));
  const { data, error } = await db().from("search_counts").select("area,place,query,searches,empty").gte("day", since).limit(20000);
  if (error) return { ready: false, areas: [], queries: [] };
  const areas = new Map<string, DemandRow>(), queries = new Map<string, DemandRow>();
  const add = (m: Map<string, DemandRow>, key: string, s: number, e: number) => {
    const r = m.get(key) ?? { key, searches: 0, empty: 0 };
    r.searches += s; r.empty += e; m.set(key, r);
  };
  for (const r of data ?? []) {
    if (r.area) add(areas, r.place ? `${r.place}, ${mainLabel(r.area)}` : mainLabel(r.area), r.searches, r.empty);
    if (r.query) add(queries, r.query, r.searches, r.empty);
  }
  const sort = (m: Map<string, DemandRow>) => [...m.values()].sort((a, b) => b.searches - a.searches).slice(0, 40);
  return { ready: true, areas: sort(areas), queries: sort(queries) };
}
