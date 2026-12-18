// Areas shown on the site. The pilot launches in Singayyanapalya only.
// To open a new area later, add it here with its centre point.
export const AREAS: { name: string; lat: number; lng: number }[] = [
  { name: "Singayyanapalya", lat: 12.9963, lng: 77.6926 },
];
export const DEFAULT_AREA = AREAS[0].name;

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
