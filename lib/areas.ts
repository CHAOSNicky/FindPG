/**
 * Main areas of Bangalore, grouped by part of the city, and the smaller places inside each.
 *
 * A PG's `area` column holds either a place name ("Singayyanapalya") or a main
 * area name ("Mahadevapura", meaning somewhere else in that area). Each place
 * name appears once in the whole list, so the main area can always be worked out.
 *
 * Checked against NoBroker locality pages, Wikipedia's list of Bangalore
 * neighbourhoods and BBMP ward names (December 2026). Some places sit on the
 * border of two areas; they're listed once, under the area people usually name.
 * To add a place or a main area, edit this list and push.
 */
import { CHENNAI_AREAS, CHENNAI_ALIASES } from "./chennai";

export type MainArea = {
  name: string; region: string; lat: number; lng: number; places: string[];
  /** Missing means Bangalore. */
  city?: string;
  /** Chennai only: 1, 2 or 3 from the places reference. */
  priority?: number;
};

const E = "East", SE = "South-East", S = "South", C = "Central", NE = "North-East", N = "North", W = "West";

export const MAIN_AREAS: MainArea[] = [
  // East
  {
    name: "Mahadevapura", region: E, lat: 12.9915, lng: 77.6984,
    places: [
      "Singayyanapalya", "RHB Colony", "Garudacharpalya", "Doddanekundi", "Hoodi", "Sadaramangala",
      "Udayanagar", "Lakshmi Sagar Layout", "Pai Layout", "Maheshwari Nagar", "Anjappa Layout",
    ],
  },
  { name: "KR Puram", region: E, lat: 13.0075, lng: 77.6959, places: ["Devasandra", "Basavanapura", "TC Palya", "Dooravani Nagar", "Bhattarahalli", "Tin Factory", "Seegehalli", "Kodigehalli (KR Puram)"] },
  {
    name: "Whitefield", region: E, lat: 12.9698, lng: 77.7500,
    places: ["ITPL", "Immadihalli", "Siddapura (Whitefield)", "Ramagondanahalli", "Nallurhalli", "Hagadur", "Kadugodi", "Channasandra", "Belathur", "Pattandur Agrahara", "EPIP Zone", "Thubarahalli"],
  },
  { name: "Marathahalli", region: E, lat: 12.9569, lng: 77.7011, places: ["Brookefield", "Kundalahalli", "Munnekollal", "Aswath Nagar", "Vibhutipura", "Kadubeesanahalli", "Sanjay Nagar (Marathahalli)", "Chinnappanahalli"] },
  { name: "Bellandur", region: E, lat: 12.9258, lng: 77.6764, places: ["Kariyammana Agrahara", "Green Glen Layout", "Ibbalur", "Kempapura (Bellandur)", "Yemalur", "Devarabisanahalli", "Belur Nagasandra"] },
  { name: "Varthur", region: E, lat: 12.9406, lng: 77.7470, places: ["Gunjur", "Panathur", "Balagere"] },
  { name: "Ramamurthy Nagar", region: E, lat: 13.0120, lng: 77.6777, places: ["Vijinapura", "Kalkere", "NGEF Layout", "Kasturi Nagar", "Akshaya Nagar"] },
  { name: "CV Raman Nagar", region: E, lat: 12.9855, lng: 77.6630, places: ["Kaggadasapura", "Baiyappanahalli", "New Thippasandra", "Malleshpalya", "Byrasandra", "DRDO Township", "GM Palya"] },

  // South-East
  {
    name: "Koramangala", region: SE, lat: 12.9352, lng: 77.6245,
    places: ["Koramangala 1st Block", "Koramangala 2nd Block", "Koramangala 3rd Block", "Koramangala 4th Block", "Koramangala 5th Block", "Koramangala 6th Block", "Koramangala 7th Block", "Koramangala 8th Block", "Ejipura", "Venkatapura", "Jakkasandra", "ST Bed Layout", "John Nagar"],
  },
  {
    name: "HSR Layout", region: SE, lat: 12.9116, lng: 77.6474,
    places: ["HSR Sector 1", "HSR Sector 2", "HSR Sector 3", "HSR Sector 4", "HSR Sector 5", "HSR Sector 6", "HSR Sector 7", "Agara", "Vanganahalli", "ITI Layout", "Parangi Palya", "Somasundarapalya"],
  },
  { name: "BTM Layout", region: SE, lat: 12.9166, lng: 77.6101, places: ["BTM 1st Stage", "BTM 2nd Stage", "Madiwala", "Mico Layout", "Jay Bheema Nagar", "Kuvempu Nagar", "Tavarekere", "Maruthi Nagar", "NS Palya"] },
  { name: "Electronic City", region: SE, lat: 12.8452, lng: 77.6602, places: ["Electronic City Phase 1", "Electronic City Phase 2", "Neeladri Nagar", "Hebbagodi", "Doddathoguru", "Shikaripalya", "Kammasandra", "Gollahalli", "Konappana Agrahara", "Huskur"] },
  { name: "Bommanahalli", region: SE, lat: 12.9030, lng: 77.6240, places: ["Hongasandra", "Garvebhavi Palya", "Kudlu Gate", "Singasandra", "Roopena Agrahara", "Mangammanapalya"] },
  { name: "Sarjapur Road", region: SE, lat: 12.9010, lng: 77.6870, places: ["Kasavanahalli", "Haralur", "Kaikondrahalli", "Doddakannelli", "Carmelaram", "Junnasandra", "Dommasandra"] },

  // South
  { name: "Jayanagar", region: S, lat: 12.9250, lng: 77.5938, places: ["Jayanagar 3rd Block", "Jayanagar 4th Block", "Jayanagar 4th T Block", "Jayanagar 5th Block", "Jayanagar 9th Block", "Tilak Nagar", "Byrasandra (Jayanagar)"] },
  { name: "JP Nagar", region: S, lat: 12.9063, lng: 77.5857, places: ["JP Nagar 1st Phase", "JP Nagar 2nd Phase", "JP Nagar 3rd Phase", "JP Nagar 5th Phase", "JP Nagar 6th Phase", "JP Nagar 7th Phase", "JP Nagar 8th Phase", "Puttenahalli", "Sarakki", "Kothnur"] },
  { name: "Bannerghatta Road", region: S, lat: 12.8890, lng: 77.5970, places: ["Arekere", "Hulimavu", "Gottigere", "Bilekahalli", "Begur", "Akshayanagar (Bannerghatta Road)", "Hulimavu Gate"] },
  { name: "Banashankari", region: S, lat: 12.9255, lng: 77.5468, places: ["Banashankari 1st Stage", "Banashankari 2nd Stage", "Banashankari 3rd Stage", "Kathriguppe", "Padmanabhanagar", "Kumaraswamy Layout", "Girinagar", "Uttarahalli", "Hosakerehalli"] },
  { name: "Basavanagudi", region: S, lat: 12.9416, lng: 77.5750, places: ["Hanumanthanagar", "Gandhi Bazaar", "NR Colony", "Chamarajpet", "Shankarapuram", "Kempegowda Nagar"] },

  // Central
  { name: "Indiranagar", region: C, lat: 12.9784, lng: 77.6408, places: ["HAL 2nd Stage", "HAL 3rd Stage", "Defence Colony", "Domlur", "Jeevan Bima Nagar", "Kodihalli", "Old Airport Road"] },
  { name: "MG Road", region: C, lat: 12.9756, lng: 77.6066, places: ["Ulsoor", "Richmond Town", "Shanti Nagar", "Shivajinagar", "Frazer Town", "Cox Town", "Cooke Town", "Vasanth Nagar", "Langford Town"] },
  { name: "Malleshwaram", region: C, lat: 13.0035, lng: 77.5709, places: ["Sadashivanagar", "Seshadripuram", "Kumara Park", "Vyalikaval", "Gandhi Nagar", "Majestic"] },

  // North-East
  { name: "Kalyan Nagar", region: NE, lat: 13.0221, lng: 77.6403, places: ["HRBR Layout", "HBR Layout", "Kammanahalli", "Banaswadi", "OMBR Layout", "Lingarajapuram", "Nagavara"] },
  { name: "Hennur", region: NE, lat: 13.0358, lng: 77.6431, places: ["Horamavu", "Kothanur", "Babusapalya", "Thanisandra", "Hennur Bande", "Geddalahalli"] },

  // North
  { name: "Hebbal", region: N, lat: 13.0358, lng: 77.5970, places: ["RT Nagar", "Ganganagar", "Sahakar Nagar", "Kodigehalli (Hebbal)", "Manyata Tech Park", "Bhoopasandra", "Sanjay Nagar (Hebbal)"] },
  { name: "Yelahanka", region: N, lat: 13.1007, lng: 77.5963, places: ["Yelahanka New Town", "Yelahanka Old Town", "Jakkur", "Attur", "Allalasandra", "Vidyaranyapura", "Kogilu"] },
  { name: "Yeshwanthpur", region: N, lat: 13.0285, lng: 77.5400, places: ["Mathikere", "Jalahalli", "Peenya", "Gokula", "BEL Layout", "Dasarahalli"] },

  // West
  { name: "Rajajinagar", region: W, lat: 12.9915, lng: 77.5520, places: ["Basaveshwaranagar", "Mahalakshmi Layout", "Nandini Layout", "Prakash Nagar", "Kamakshipalya", "Magadi Road"] },
  { name: "Vijayanagar", region: W, lat: 12.9719, lng: 77.5350, places: ["Chandra Layout", "RPC Layout", "Nagarbhavi", "Attiguppe", "Hosahalli", "Nayandahalli", "Govindarajanagar"] },
  { name: "RR Nagar", region: W, lat: 12.9274, lng: 77.5155, places: ["Kengeri", "Kengeri Satellite Town", "Ideal Homes Township", "BEML Layout", "Channasandra (RR Nagar)", "Halagevaderahalli"] },
];

export const REGIONS = [E, SE, S, C, NE, N, W];

// ---------------- Cities ----------------

export const DEFAULT_CITY = "Bangalore";
export const CITIES = ["Bangalore", "Chennai"] as const;
export const isCity = (c: unknown): c is string => typeof c === "string" && (CITIES as readonly string[]).includes(c);

/** All main areas of a city. */
export const areasOf = (city: string): MainArea[] => (city === "Chennai" ? CHENNAI_AREAS : MAIN_AREAS);
export const cityOfMain = (m: MainArea) => m.city ?? DEFAULT_CITY;
export const findMain = (city: string, name: string) => areasOf(city).find((m) => m.name === name);

/**
 * Where a city's pages live. Bangalore keeps the addresses it always had (/, /pg-in-…);
 * other cities get their name first (/chennai, /chennai/pg-in-…).
 */
export const cityHome = (city: string) => (city === DEFAULT_CITY ? "/" : `/${city.toLowerCase()}`);
const cityPrefix = (city: string) => (city === DEFAULT_CITY ? "" : `/${city.toLowerCase()}`);

export const DEFAULT_AREA = MAIN_AREAS[0].name;
/** How the site names the city a page is about when no city is given. */
export const REGION = "Bangalore";
/** Every city the site covers, for site-wide words. */
export const ALL_CITIES_TEXT = "Bangalore & Chennai";

// ---------------- What a PG's area column holds ----------------
//
// Bangalore PGs store the place name ("Singayyanapalya") or the main area name
// ("Mahadevapura"), as they always have. Chennai PGs store the city, main area and
// place, like "Chennai/Sholinganallur/Karapakkam" or "Chennai/Sholinganallur", because
// in Chennai a place can share its main area's name.

const placeToMain = new Map<string, string>();
for (const m of MAIN_AREAS) for (const p of m.places) placeToMain.set(p, m.name);
const mainNames = new Set(MAIN_AREAS.map((m) => m.name));

export type AreaLoc = { city: string; main: string; place: string };

/** The stored value for a city, main area and (optional) place. */
export function areaId(city: string, main: string, place?: string): string {
  if (city === DEFAULT_CITY) return place || main;
  return [city, main, place].filter(Boolean).join("/");
}

/** The stored value for a main area on its own (also used in the waitlist and search counts). */
export const mainId = (city: string, main: string) => areaId(city, main);

/** City, main area and place of a stored value, or undefined if it isn't on the list. */
export function locate(stored: unknown): AreaLoc | undefined {
  if (typeof stored !== "string") return undefined;
  if (stored.startsWith("Chennai/")) {
    const [, main, place, extra] = stored.split("/");
    const m = findMain("Chennai", main);
    if (!m || extra !== undefined || (place !== undefined && !m.places.includes(place))) return undefined;
    return { city: "Chennai", main, place: place ?? "" };
  }
  if (mainNames.has(stored)) return { city: DEFAULT_CITY, main: stored, place: "" };
  const main = placeToMain.get(stored);
  return main ? { city: DEFAULT_CITY, main, place: stored } : undefined;
}

export const isValidArea = (a: unknown): a is string => !!locate(a);

/** Older names for places that were renamed, so PGs saved with them keep their place. */
const RENAMED: Record<string, string> = { Siddapura: "Siddapura (Whitefield)", Kempapura: "Kempapura (Bellandur)" };

/** PGs saved with an area that's no longer on the list show under the default main area. */
export function areaName(area: string | null | undefined): string {
  if (area && RENAMED[area]) return RENAMED[area];
  return isValidArea(area) ? area : DEFAULT_AREA;
}

const locOf = (stored: string): AreaLoc => locate(areaName(stored)) ?? { city: DEFAULT_CITY, main: DEFAULT_AREA, place: "" };

/** The main area a stored area belongs to. */
export const mainAreaOf = (stored: string): string => locOf(stored).main;
/** The place inside the main area, or "" when the PG only has a main area. */
export const placeOf = (stored: string): string => locOf(stored).place;
/** The city a stored area is in. */
export const cityOf = (stored: string): string => locOf(stored).city;

/** "Singayyanapalya, Mahadevapura", or just "Mahadevapura". */
export function areaLabel(stored: string): string {
  const { main, place } = locOf(stored);
  return place ? `${place}, ${main}` : main;
}

/** A stored main-area value, for the admin page: "Mahadevapura", or "Sholinganallur, Chennai". */
export function mainLabel(id: string): string {
  const loc = locate(id);
  return loc && loc.city !== DEFAULT_CITY ? `${loc.main}, ${loc.city}` : id;
}

/** Main areas grouped for drop-down lists: by part of the city in Bangalore, in priority order in Chennai. */
export function areaGroups(city: string): { label: string; areas: MainArea[] }[] {
  if (city === "Chennai") return [{ label: "Chennai", areas: CHENNAI_AREAS }];
  return REGIONS.map((region) => ({ label: `${region} Bangalore`, areas: MAIN_AREAS.filter((m) => m.region === region) }));
}

// ---------------- Spellings and web addresses ----------------

/**
 * A loose spelling key, so "Singgayanapalya", "Singayyanapalya" and
 * "Singayanapalya" all match: letters and digits only, lower case, with
 * repeated letters squeezed to one and a few common sound swaps evened out.
 */
export function spellKey(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace(/(ee|ii)/g, "i")
    .replace(/(oo|uu)/g, "u")
    .replace(/w/g, "v")
    .replace(/th/g, "t")
    .replace(/dh/g, "d")
    .replace(/(.)\1+/g, "$1")
    .replace(/ah?(?=[^aeiou]|$)/g, "a");
}

/** Other names people use for a Bangalore place, beyond spelling differences. */
const ALIASES: Record<string, string[]> = {
  Singayyanapalya: ["Singayanapalya", "Singaiahnapalya", "Singayana Palya"],
  "Garudacharpalya": ["Garudacharapalya", "Garudachar Palya"],
  "KR Puram": ["Krishnarajapuram", "K R Puram"],
  "HSR Layout": ["HSR"],
  "BTM Layout": ["BTM"],
  "JP Nagar": ["Jayaprakash Nagar", "J P Nagar"],
  "RR Nagar": ["Rajarajeshwari Nagar", "R R Nagar"],
  "CV Raman Nagar": ["C V Raman Nagar"],
  Marathahalli: ["Marathalli"],
};

/** Every spelling key a place or main area is known by, in its city. Aliases are for search only. */
export function keysFor(name: string, city: string = DEFAULT_CITY): string[] {
  const aliases = (city === "Chennai" ? CHENNAI_ALIASES : ALIASES)[name] ?? [];
  return [name, ...aliases].map(spellKey);
}

/**
 * Spelling keys of a main area. In Chennai a main area can share its name with one of
 * its places ("Sholinganallur"); the place's aliases (like ELCOT) belong to the place only.
 */
export function mainKeys(name: string, city: string = DEFAULT_CITY): string[] {
  return city === "Chennai" ? [spellKey(name)] : keysFor(name, city);
}

/**
 * Places and main areas a typed search names exactly, by name or alias, in any city:
 * "Thuraipakkam" finds Thoraipakkam, "Chrompet" finds Chromepet.
 */
export function resolveArea(text: string): AreaLoc[] {
  const k = spellKey(text);
  if (k.length < 3) return [];
  const out: AreaLoc[] = [];
  for (const city of CITIES)
    for (const m of areasOf(city)) {
      if (mainKeys(m.name, city).includes(k)) out.push({ city, main: m.name, place: "" });
      for (const pl of m.places) if (keysFor(pl, city).includes(k)) out.push({ city, main: m.name, place: pl });
    }
  // A place named like its main area ("Velachery" in Velachery) counts once, as the main area.
  return out.filter((a, i) => !(a.place && a.place === a.main && out.some((b, j) => j !== i && b.city === a.city && b.main === a.main && !b.place)));
}

/** Lower-case words joined by hyphens, for web addresses. */
export function slugify(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

export const areaPath = (main: string, place?: string, city: string = DEFAULT_CITY) =>
  `${cityPrefix(city)}/pg-in-${slugify(main)}${place ? `/${slugify(place)}` : ""}`;

export function mainAreaBySlug(slug: string, city: string = DEFAULT_CITY): MainArea | undefined {
  if (!slug.startsWith("pg-in-")) return undefined;
  const s = slug.slice(6);
  return areasOf(city).find((m) => slugify(m.name) === s);
}

export function placeBySlug(main: MainArea, slug: string): string | undefined {
  return main.places.find((p) => slugify(p) === slug);
}

/** Main areas of the same city nearest to this one, closest first. */
export function nearestAreas(name: string, city: string = DEFAULT_CITY): MainArea[] {
  const all = areasOf(city);
  const m = all.find((x) => x.name === name);
  if (!m) return all;
  const d = (x: MainArea) => (x.lat - m.lat) ** 2 + ((x.lng - m.lng) * Math.cos((m.lat * Math.PI) / 180)) ** 2;
  return all.filter((x) => x.name !== name).sort((a, b) => d(a) - d(b));
}

/**
 * For a PG saved as "somewhere else in" a main area, the place its name,
 * address or landmark mentions, in any spelling. Undefined if none does.
 */
export function guessPlace(main: string, texts: string[], city: string = DEFAULT_CITY): string | undefined {
  const m = findMain(city, main);
  if (!m) return undefined;
  const hay = texts.map(spellKey).join("|");
  let best: { place: string; len: number } | undefined;
  for (const place of m.places)
    for (const k of keysFor(place, city))
      if (k.length >= 4 && hay.includes(k) && (!best || k.length > best.len)) best = { place, len: k.length };
  return best?.place;
}
