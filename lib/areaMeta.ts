import type { Metadata } from "next";
import { areaPath, type MainArea } from "./areas";
import { liveListings } from "./listings";
import { inPlace } from "./match";

/** Pages with no live PG yet stay out of Google until one is listed (thin pages hurt the whole site). */
export function areaMetadata(main: MainArea, place: string | undefined, livePgs: number): Metadata {
  const where = place ? `${place}, ${main.name}` : main.name;
  const title = `PG in ${where}, Bangalore: beds free right now`;
  const near = place ? "" : ` Covers ${main.places.slice(0, 6).join(", ")} and nearby.`;
  const description = `Find a PG in ${where}, Bangalore with a bed free right now. Live vacancy updates from PG owners with rent, sharing type and photos. Call or WhatsApp the PG directly, free.${near}`;
  const url = areaPath(main.name, place);
  return {
    title: { absolute: `${title} | FindPG` },
    description,
    alternates: { canonical: url },
    robots: livePgs > 0 ? undefined : { index: false, follow: true },
    openGraph: { title, description, url },
    twitter: { card: "summary_large_image", title, description },
  };
}

export async function livePgsIn(main: string, place?: string): Promise<number> {
  try {
    return (await liveListings()).filter((p) => p.mainArea === main && (!place || inPlace(p, place))).length;
  } catch {
    return 1; // if the database is down, don't tell Google to drop the page
  }
}
