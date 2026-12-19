/** Listing details kept in the pgs.details column (see supabase/details.sql). */
export type PgDetails = {
  meals?: string[];
  curfew?: string;
  notice?: string;
  lock_in?: string;
  visitors?: string;
  /** Set by the admin after calling the owner once: "Owner confirmed by FindPG". */
  confirmed_at?: string;
};

export const MEALS = ["Breakfast", "Lunch", "Dinner"] as const;
export const NOTICE = ["", "No notice needed", "15 days", "1 month", "2 months"] as const;
export const LOCK_IN = ["", "No lock-in", "1 month", "3 months", "6 months", "11 months"] as const;
export const VISITORS = ["", "Visitors allowed", "Visitors till evening", "No visitors in rooms", "No visitors"] as const;

const pick = <T extends readonly string[]>(list: T, v: unknown) => (typeof v === "string" && (list as readonly string[]).includes(v) && v ? v : undefined);

/** Cleans details from a form or the database, keeping only known values. */
export function cleanDetails(raw: unknown): PgDetails {
  const d = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const meals = Array.isArray(d.meals) ? d.meals.filter((m): m is string => (MEALS as readonly string[]).includes(String(m))) : [];
  const curfew = typeof d.curfew === "string" ? d.curfew.replace(/\s+/g, " ").trim().slice(0, 40) : "";
  const out: PgDetails = {};
  if (meals.length) out.meals = MEALS.filter((m) => meals.includes(m));
  if (curfew) out.curfew = curfew;
  const notice = pick(NOTICE, d.notice), lock = pick(LOCK_IN, d.lock_in), vis = pick(VISITORS, d.visitors);
  if (notice) out.notice = notice;
  if (lock) out.lock_in = lock;
  if (vis) out.visitors = vis;
  if (typeof d.confirmed_at === "string" && !Number.isNaN(Date.parse(d.confirmed_at))) out.confirmed_at = d.confirmed_at;
  return out;
}

/** Fewer photos than this and the owner is asked to add more. */
export const GOOD_PHOTOS = 4;
