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
export type MainArea = { name: string; region: string; lat: number; lng: number; places: string[] };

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

export const DEFAULT_AREA = MAIN_AREAS[0].name;
/** How the site names the whole region it covers. */
export const REGION = "Bangalore";

const placeToMain = new Map<string, string>();
for (const m of MAIN_AREAS) for (const p of m.places) placeToMain.set(p, m.name);
const mainNames = new Set(MAIN_AREAS.map((m) => m.name));

export const isValidArea = (a: unknown): a is string => typeof a === "string" && (mainNames.has(a) || placeToMain.has(a));

/** The main area a stored area belongs to. */
export function mainAreaOf(area: string): string {
  return mainNames.has(area) ? area : placeToMain.get(area) ?? DEFAULT_AREA;
}

/** The place inside the main area, or "" when the PG only has a main area. */
export function placeOf(area: string): string {
  return placeToMain.has(area) ? area : "";
}

/** "Singayyanapalya, Mahadevapura", or just "Mahadevapura". */
export function areaLabel(area: string): string {
  const place = placeOf(area);
  return place ? `${place}, ${mainAreaOf(area)}` : mainAreaOf(area);
}

/** Older names for places that were renamed, so PGs saved with them keep their place. */
const RENAMED: Record<string, string> = { Siddapura: "Siddapura (Whitefield)", Kempapura: "Kempapura (Bellandur)" };

/** PGs saved with an area that's no longer on the list show under the default main area. */
export function areaName(area: string | null | undefined): string {
  if (area && RENAMED[area]) return RENAMED[area];
  return isValidArea(area) ? area : DEFAULT_AREA;
}

/** Main areas grouped by part of the city, for drop-down lists. */
export const AREA_GROUPS = REGIONS.map((region) => ({ region, areas: MAIN_AREAS.filter((m) => m.region === region) }));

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

/** Other names people use for a place, beyond spelling differences. */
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

/** Every spelling key a place or main area is known by. */
export function keysFor(name: string): string[] {
  return [name, ...(ALIASES[name] ?? [])].map(spellKey);
}

/** Lower-case words joined by hyphens, for web addresses. */
export function slugify(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

export const areaPath = (main: string, place?: string) =>
  `/pg-in-${slugify(main)}${place ? `/${slugify(place)}` : ""}`;

export function mainAreaBySlug(slug: string): MainArea | undefined {
  if (!slug.startsWith("pg-in-")) return undefined;
  const s = slug.slice(6);
  return MAIN_AREAS.find((m) => slugify(m.name) === s);
}

export function placeBySlug(main: MainArea, slug: string): string | undefined {
  return main.places.find((p) => slugify(p) === slug);
}

/** Main areas nearest to this one, closest first. */
export function nearestAreas(name: string): MainArea[] {
  const m = MAIN_AREAS.find((x) => x.name === name);
  if (!m) return MAIN_AREAS;
  const d = (x: MainArea) => (x.lat - m.lat) ** 2 + ((x.lng - m.lng) * Math.cos((m.lat * Math.PI) / 180)) ** 2;
  return MAIN_AREAS.filter((x) => x.name !== name).sort((a, b) => d(a) - d(b));
}

/**
 * For a PG saved as "somewhere else in" a main area, the place its name,
 * address or landmark mentions, in any spelling. Undefined if none does.
 */
export function guessPlace(main: string, texts: string[]): string | undefined {
  const m = MAIN_AREAS.find((x) => x.name === main);
  if (!m) return undefined;
  const hay = texts.map(spellKey).join("|");
  let best: { place: string; len: number } | undefined;
  for (const place of m.places)
    for (const k of keysFor(place))
      if (k.length >= 4 && hay.includes(k) && (!best || k.length > best.len)) best = { place, len: k.length };
  return best?.place;
}
