import type { Listing } from "./types";
import { findMain, keysFor, mainKeys, spellKey } from "./areas";

/** Text of a listing that searches look through, as one spelling key. */
function haystack(p: Listing): string {
  return [p.name, p.address, p.landmark, p.gender, p.food, ...p.amenities].map(spellKey).join("|")
    + "|" + [...(p.place ? keysFor(p.place, p.city) : []), ...mainKeys(p.mainArea, p.city)].join("|");
}

/**
 * Is this PG in the place (a place of the PG's own main area)? Either the owner
 * picked the place, or they picked "somewhere else in" its main area and the
 * address or landmark names the place, in any spelling.
 */
export function inPlace(p: Listing, place: string): boolean {
  if (p.place === place) return true;
  if (p.place || !findMain(p.city, p.mainArea)?.places.includes(place)) return false;
  const hay = [p.name, p.address, p.landmark].map(spellKey).join("|");
  return keysFor(place, p.city).some((k) => k.length >= 4 && hay.includes(k));
}

/** Does the search text match? Every word must appear, in any spelling. */
export function matchesText(p: Listing, q: string): boolean {
  const words = q.split(/\s+/).map(spellKey).filter(Boolean);
  if (!words.length) return true;
  const hay = haystack(p);
  return words.every((w) => hay.includes(w));
}

/** Gender filter: co-living PGs take both boys and girls, so they show under both. */
export function matchesGender(p: Listing, gender: string): boolean {
  return !gender || p.gender === gender || (p.gender === "Co-living" && (gender === "Boys" || gender === "Girls"));
}
