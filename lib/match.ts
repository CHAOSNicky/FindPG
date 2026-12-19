import type { Listing } from "./types";
import { keysFor, mainAreaOf, spellKey } from "./areas";

/** Text of a listing that searches look through, as one spelling key. */
function haystack(p: Listing): string {
  return [p.name, p.address, p.landmark, p.gender, p.food, ...p.amenities].map(spellKey).join("|")
    + "|" + [...keysFor(p.area), ...keysFor(p.mainArea)].join("|");
}

/**
 * Is this PG in the place? Either the owner picked the place, or they picked
 * "somewhere else in" its main area and the address or landmark names the
 * place, in any spelling.
 */
export function inPlace(p: Listing, place: string): boolean {
  if (p.area === place) return true;
  if (p.area !== p.mainArea || p.mainArea !== mainAreaOf(place)) return false;
  const hay = [p.name, p.address, p.landmark].map(spellKey).join("|");
  return keysFor(place).some((k) => k.length >= 4 && hay.includes(k));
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
