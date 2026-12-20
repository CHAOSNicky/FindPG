import "server-only";
import { db, publicUrl } from "./db";
import { STALE_DAYS, areaName } from "./constants";
import { mainAreaOf, slugify, guessPlace, locate, areaId } from "./areas";
import type { Listing, Vacancy } from "./types";
import { cleanDetails } from "./details";
import { ratingsFor } from "./reviews";

const BASE_COLUMNS =
  "id,manager_id,name,area,gender,address,landmark,phone,whatsapp,food,deposit,amenities,about,lat,lng,photos,free_until,paid_until,hidden,vacancy_updated_at,created_at,updated_at";

let detailsReady: { ok: boolean; at: number } | null = null;

/** True once supabase/details.sql has added the details column. Checked once a minute. */
export async function hasDetails(): Promise<boolean> {
  if (detailsReady && (detailsReady.ok || Date.now() - detailsReady.at < 60000)) return detailsReady.ok;
  const { error } = await db().from("pgs").select("details").limit(1);
  detailsReady = { ok: !error, at: Date.now() };
  return detailsReady.ok;
}

/** Columns to read for a PG: the details column only once it exists, so the site keeps working before the SQL runs. */
export async function pgColumns(): Promise<string> {
  return (await hasDetails()) ? `${BASE_COLUMNS},details` : BASE_COLUMNS;
}

export type PgRow = {
  id: string;
  manager_id: string;
  name: string;
  area: string;
  gender: string;
  address: string;
  landmark: string;
  phone: string;
  whatsapp: string;
  food: string;
  deposit: number | null;
  amenities: string[];
  about: string;
  lat: number | null;
  lng: number | null;
  photos: string[];
  free_until: string;
  paid_until: string | null;
  hidden: boolean;
  vacancy_updated_at: string;
  created_at: string;
  updated_at: string;
  details?: unknown;
};

export type PgStatus = "live" | "hidden";

/**
 * Is the PG shown to the public right now. FindPG is free, so every PG is live
 * unless the admin hid it (or blocked its manager). The old free_until and
 * paid_until columns stay in the database but no longer hide anything.
 */
export function statusOf(pg: Pick<PgRow, "hidden">, _now = Date.now()): PgStatus {
  return pg.hidden ? "hidden" : "live";
}

export const isLive = (s: PgStatus) => s === "live";

export function isStale(vacancyUpdatedAt: string, now = Date.now()) {
  return now - new Date(vacancyUpdatedAt).getTime() > STALE_DAYS * 86400000;
}

export function toListing(pg: PgRow, vacancies: Vacancy[]): Listing {
  const saved = areaName(pg.area);
  const loc = locate(saved)!;
  // An owner who picked "somewhere else in Mahadevapura" but wrote "Near Singgayanapalya Metro"
  // is shown under Singayyanapalya. Nothing is changed in the database.
  const place = loc.place || (guessPlace(loc.main, [pg.name, pg.address, pg.landmark], loc.city) ?? "");
  return {
    id: pg.id,
    name: pg.name,
    area: areaId(loc.city, loc.main, place),
    city: loc.city,
    mainArea: loc.main,
    place,
    areaLabel: place ? `${place}, ${loc.main}` : loc.main,
    gender: pg.gender,
    address: pg.address,
    landmark: pg.landmark,
    phone: pg.phone,
    whatsapp: pg.whatsapp,
    food: pg.food,
    deposit: pg.deposit,
    amenities: pg.amenities ?? [],
    about: pg.about,
    lat: pg.lat,
    lng: pg.lng,
    photos: (pg.photos ?? []).map(publicUrl),
    vacancy_updated_at: pg.vacancy_updated_at,
    vacancies: [...vacancies].sort((a, b) => a.sort - b.sort),
    path: `/pg/${pg.id}`,
    details: cleanDetails(pg.details),
    since: pg.created_at,
  };
}

export async function vacanciesFor(pgIds: string[]): Promise<Map<string, Vacancy[]>> {
  const map = new Map<string, Vacancy[]>();
  if (!pgIds.length) return map;
  const { data, error } = await db()
    .from("vacancies")
    .select("id,pg_id,sharing,rent,beds_free,roommates,sort")
    .in("pg_id", pgIds);
  if (error) throw error;
  for (const v of data ?? []) {
    const list = map.get(v.pg_id) ?? [];
    list.push({ id: v.id, sharing: v.sharing, rent: v.rent, beds_free: v.beds_free, roommates: v.roommates, sort: v.sort });
    map.set(v.pg_id, list);
  }
  return map;
}

/** All PGs the public can see right now. */
export async function liveListings(): Promise<Listing[]> {
  const { data, error } = await db()
    .from("pgs")
    .select(await pgColumns())
    .eq("hidden", false)
    .order("vacancy_updated_at", { ascending: false })
    .limit(1000);
  if (error) throw error;
  const rows = ((data ?? []) as unknown as PgRow[]).filter((r) => isLive(statusOf(r)));
  const ids = rows.map((r) => r.id);
  const [vac, ratings] = await Promise.all([vacanciesFor(ids), ratingsFor(ids)]);
  const slugs = slugMap(rows);
  return rows.map((r) => ({ ...toListing(r, vac.get(r.id) ?? []), rating: ratings.get(r.id), path: `/pg/${slugs.get(r.id)}` }));
}

type SlugRow = Pick<PgRow, "id" | "name" | "area" | "created_at">;

/**
 * Readable addresses for live PGs: "sr-comforts-co-living-pg-mahadevapura".
 * If two PGs would get the same one, the later-added PG gets "-2", "-3" and so on.
 */
export function slugMap(rows: SlugRow[]): Map<string, string> {
  const out = new Map<string, string>();
  const used = new Set<string>();
  for (const r of [...rows].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id))) {
    const main = mainAreaOf(areaName(r.area));
    const name = slugify(r.name);
    const base = name.includes(slugify(main)) ? name : slugify(`${r.name} ${main}`);
    let slug = base || "pg";
    for (let i = 2; used.has(slug); i++) slug = `${base}-${i}`;
    used.add(slug);
    out.set(r.id, slug);
  }
  return out;
}

/** Live PGs' readable addresses, for turning an address back into a PG. */
export async function liveSlugs(): Promise<Map<string, string>> {
  const { data, error } = await db().from("pgs").select("id,name,area,created_at,hidden").eq("hidden", false).limit(5000);
  if (error) throw error;
  return slugMap((data ?? []) as SlugRow[]);
}

export async function pgById(id: string): Promise<PgRow | null> {
  const { data } = await db().from("pgs").select(await pgColumns()).eq("id", id).maybeSingle();
  return (data as unknown as PgRow) ?? null;
}

export type StatRow = { pg_id: string; month: string; views: number; calls: number; whatsapps: number };

export async function statsFor(pgIds: string[]): Promise<StatRow[]> {
  if (!pgIds.length) return [];
  const { data } = await db().from("enquiry_stats").select("pg_id,month,views,calls,whatsapps").in("pg_id", pgIds);
  return (data ?? []) as StatRow[];
}

export function sumStats(rows: StatRow[], pgId: string, month?: string) {
  const out = { views: 0, calls: 0, whatsapps: 0 };
  for (const r of rows) {
    if (r.pg_id !== pgId || (month && r.month !== month)) continue;
    out.views += r.views;
    out.calls += r.calls;
    out.whatsapps += r.whatsapps;
  }
  return out;
}
