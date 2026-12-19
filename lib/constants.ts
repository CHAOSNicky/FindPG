// Areas live in lib/areas.ts.
export { DEFAULT_AREA, REGION, areaName } from "./areas";

export const GENDERS = ["Boys", "Girls", "Co-living"] as const;
export const SHARING = ["Single", "Double", "Triple", "Four"] as const;
export const ROOMMATES = ["Male", "Female", "Mixed"] as const;
export const FOOD = ["Veg meals", "Veg & non-veg meals", "No food"] as const;
export const AMENITIES = [
  "Wi-Fi", "Food", "AC", "Attached bathroom", "Hot water", "Washing machine", "Housekeeping",
  "Power backup", "Parking", "CCTV", "Fridge", "TV", "Gym",
] as const;

export const MAX_PHOTOS = 6;

/** A PG whose beds were not updated or confirmed for this many days counts as stale. */
export const STALE_DAYS = 7;

/** How often the public pages refresh themselves, in seconds. */
export const REFRESH_SECONDS = 60;
