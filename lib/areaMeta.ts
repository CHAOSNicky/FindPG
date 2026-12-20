import type { Metadata } from "next";
import { areaPath, cityOfMain, DEFAULT_CITY, type MainArea } from "./areas";
import { liveListings } from "./listings";
import { inPlace } from "./match";
import { inr } from "./format";

export type AreaStats = { count: number; beds: number; minRent: number | null };

/**
 * Title and description from what's actually listed there. Pages with no live PG yet stay
 * out of Google until one is listed (thin pages hurt the whole site); that switches by itself.
 */
export function areaMetadata(main: MainArea, place: string | undefined, s: AreaStats): Metadata {
  const where = place ? `${place}, ${main.name}` : main.name;
  const city = cityOfMain(main);
  const title = `PG in ${where}, ${city}: beds free right now`;
  const near = place ? "" : ` Covers ${main.places.slice(0, 6).join(", ")} and nearby.`;
  const description = s.count > 0
    ? `${s.count} PG${s.count === 1 ? "" : "s"} in ${where}, ${city}` +
      (s.beds > 0 ? ` with ${s.beds} bed${s.beds === 1 ? "" : "s"} free now` : ", full right now") +
      (s.minRent ? `, rent from ${inr(s.minRent)} a month` : "") +
      `. Owners update free beds themselves; see photos, sharing and food, then call or WhatsApp the PG directly, free.${near}`
    : `Find a PG in ${where}, ${city} with a bed free right now. Live vacancy updates from PG owners with rent, sharing type and photos. Call or WhatsApp the PG directly, free.${near}`;
  const url = areaPath(main.name, place, city);
  return {
    title: { absolute: `${title} | FindPG` },
    description,
    alternates: { canonical: url },
    robots: s.count > 0 ? undefined : { index: false, follow: true },
    openGraph: { title, description, url },
    twitter: { card: "summary_large_image", title, description },
  };
}

export async function areaStats(main: string, place?: string, city: string = DEFAULT_CITY): Promise<AreaStats> {
  try {
    const here = (await liveListings()).filter((p) => p.city === city && p.mainArea === main && (!place || inPlace(p, place)));
    const open = here.flatMap((p) => p.vacancies.filter((v) => v.beds_free > 0));
    return { count: here.length, beds: open.reduce((a, v) => a + v.beds_free, 0), minRent: open.length ? Math.min(...open.map((v) => v.rent)) : null };
  } catch {
    return { count: 1, beds: 0, minRent: null }; // if the database is down, don't tell Google to drop the page
  }
}

/** Live PGs in a whole city (1 if the database is down). */
export async function livePgsInCity(city: string): Promise<number> {
  try {
    return (await liveListings()).filter((p) => p.city === city).length;
  } catch {
    return 1;
  }
}
