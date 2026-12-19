import "server-only";
import { db, publicUrl } from "./db";
import { STALE_DAYS, areaName } from "./constants";
import type { Listing, Vacancy } from "./types";
import { ratingsFor } from "./reviews";

export const PG_COLUMNS =
  "id,manager_id,name,area,gender,address,landmark,phone,whatsapp,food,deposit,amenities,about,lat,lng,photos,free_until,paid_until,hidden,vacancy_updated_at,created_at,updated_at";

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
};

export type PgStatus = "free" | "paid" | "unpaid" | "hidden";

/** Is the PG shown to the public right now, and why. */
export function statusOf(pg: Pick<PgRow, "free_until" | "paid_until" | "hidden">, now = Date.now()): PgStatus {
  if (pg.hidden) return "hidden";
  if (pg.paid_until && new Date(pg.paid_until).getTime() > now) return "paid";
  if (new Date(pg.free_until).getTime() > now) return "free";
  return "unpaid";
}

export const isLive = (s: PgStatus) => s === "free" || s === "paid";

export function isStale(vacancyUpdatedAt: string, now = Date.now()) {
  return now - new Date(vacancyUpdatedAt).getTime() > STALE_DAYS * 86400000;
}

export function toListing(pg: PgRow, vacancies: Vacancy[]): Listing {
  return {
    id: pg.id,
    name: pg.name,
    area: areaName(pg.area),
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
  const now = Date.now();
  const { data, error } = await db()
    .from("pgs")
    .select(PG_COLUMNS)
    .eq("hidden", false)
    .order("vacancy_updated_at", { ascending: false })
    .limit(1000);
  if (error) throw error;
  // Free or paid check done here rather than in the query, so it doesn't depend on filter syntax.
  const rows = ((data ?? []) as PgRow[]).filter((r) => isLive(statusOf(r, now)));
  const ids = rows.map((r) => r.id);
  const [vac, ratings] = await Promise.all([vacanciesFor(ids), ratingsFor(ids)]);
  return rows.map((r) => ({ ...toListing(r, vac.get(r.id) ?? []), rating: ratings.get(r.id) }));
}

export async function pgById(id: string): Promise<PgRow | null> {
  const { data } = await db().from("pgs").select(PG_COLUMNS).eq("id", id).maybeSingle();
  return (data as PgRow) ?? null;
}

export async function paymentQrUrl(): Promise<string | null> {
  const { data } = await db().from("settings").select("value").eq("key", "qr_path").maybeSingle();
  return data?.value ? publicUrl(data.value) : null;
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
