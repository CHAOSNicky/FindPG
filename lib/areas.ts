/**
 * Main areas of East Bangalore and the smaller places inside each.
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
export type MainArea = { name: string; lat: number; lng: number; places: string[] };

export const MAIN_AREAS: MainArea[] = [
  {
    name: "Mahadevapura", lat: 12.9915, lng: 77.6984,
    places: [
      "Singayyanapalya", "RHB Colony", "Garudacharpalya", "Doddanekundi", "Hoodi", "Sadaramangala",
      "Udayanagar", "Lakshmi Sagar Layout", "Pai Layout", "Maheshwari Nagar", "Anjappa Layout",
    ],
  },
  {
    name: "KR Puram", lat: 13.0075, lng: 77.6959,
    places: ["Devasandra", "Basavanapura", "TC Palya", "Dooravani Nagar", "Bhattarahalli", "Tin Factory", "Seegehalli", "Kodigehalli (KR Puram)"],
  },
  {
    name: "Whitefield", lat: 12.9698, lng: 77.7500,
    places: [
      "ITPL", "Immadihalli", "Siddapura", "Ramagondanahalli", "Nallurhalli", "Hagadur", "Kadugodi",
      "Channasandra", "Belathur", "Pattandur Agrahara", "EPIP Zone", "Thubarahalli",
    ],
  },
  {
    name: "Marathahalli", lat: 12.9569, lng: 77.7011,
    places: ["Brookefield", "Kundalahalli", "Munnekollal", "Aswath Nagar", "Vibhutipura", "Kadubeesanahalli", "Sanjay Nagar (Marathahalli)", "Chinnappanahalli"],
  },
  {
    name: "Bellandur", lat: 12.9258, lng: 77.6764,
    places: ["Kariyammana Agrahara", "Green Glen Layout", "Ibbalur", "Kempapura", "Yemalur", "Devarabisanahalli", "Belur Nagasandra"],
  },
  {
    name: "Varthur", lat: 12.9406, lng: 77.7470,
    places: ["Gunjur", "Panathur", "Balagere"],
  },
  {
    name: "Ramamurthy Nagar", lat: 13.0120, lng: 77.6777,
    places: ["Vijinapura", "Kalkere", "NGEF Layout", "Kasturi Nagar", "Akshaya Nagar"],
  },
  {
    name: "CV Raman Nagar", lat: 12.9855, lng: 77.6630,
    places: ["Kaggadasapura", "Baiyappanahalli", "New Thippasandra", "Malleshpalya", "Byrasandra", "DRDO Township", "GM Palya"],
  },
];

export const DEFAULT_AREA = MAIN_AREAS[0].name;
/** How the site names the whole region it covers. */
export const REGION = "East Bangalore";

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

/** PGs saved with an area that's no longer on the list show under the default main area. */
export function areaName(area: string | null | undefined): string {
  return isValidArea(area) ? area : DEFAULT_AREA;
}
