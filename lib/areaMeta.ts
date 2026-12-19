import type { Metadata } from "next";
import { areaPath, type MainArea } from "./areas";

export function areaMetadata(main: MainArea, place?: string): Metadata {
  const where = place ? `${place}, ${main.name}` : main.name;
  const title = `PG in ${where}, Bangalore: beds free right now`;
  const near = place ? "" : ` Covers ${main.places.slice(0, 6).join(", ")} and nearby.`;
  const description = `Find a PG in ${where}, Bangalore with a bed free right now. Live vacancy updates from PG owners with rent, sharing type and photos. Call or WhatsApp the PG directly, free.${near}`;
  const url = areaPath(main.name, place);
  return {
    title: { absolute: `${title} | FindPG` },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url },
    twitter: { card: "summary_large_image", title, description },
  };
}
