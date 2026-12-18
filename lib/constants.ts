// Areas shown on the site. The pilot launches in Mahadevapura only.
// To open a new area later, add it here with its centre point.
export const AREAS: { name: string; lat: number; lng: number }[] = [
  { name: "Mahadevapura", lat: 12.9915, lng: 77.6984 },
];
export const DEFAULT_AREA = AREAS[0].name;

// PGs saved before an area was renamed (Singayyanapalya became Mahadevapura)
// show under the current area until the manager saves them again.
export function areaName(area: string | null | undefined): string {
  return area && AREAS.some((a) => a.name === area) ? area : DEFAULT_AREA;
}

export const GENDERS = ["Boys", "Girls", "Co-living"] as const;
export const SHARING = ["Single", "Double", "Triple", "Four"] as const;
export const ROOMMATES = ["Male", "Female", "Mixed"] as const;
export const FOOD = ["Veg meals", "Veg & non-veg meals", "No food"] as const;
export const AMENITIES = [
  "Wi-Fi", "Food", "AC", "Hot water", "Washing machine", "Housekeeping",
  "Power backup", "Parking", "CCTV", "Fridge", "TV", "Gym",
] as const;

export const MAX_PHOTOS = 6;
export const MONTHLY_FEE = 100;
export const FREE_MONTHS = 2;

/** A PG whose beds were not updated or confirmed for this many days counts as stale. */
export const STALE_DAYS = 7;

/** How often the public pages refresh themselves, in seconds. */
export const REFRESH_SECONDS = 60;
