import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { liveListings } from "@/lib/listings";
import { MAIN_AREAS, areaPath } from "@/lib/areas";
import { inPlace } from "@/lib/match";

// Built on each request, so new PGs and areas show up straight away.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "hourly", priority: 1 },
    ...MAIN_AREAS.map((m) => ({ url: `${SITE_URL}${areaPath(m.name)}`, changeFrequency: "daily" as const, priority: 0.9 })),
    { url: `${SITE_URL}/owner/signup`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];
  try {
    const pgs = await liveListings();
    // Place pages only once a PG is listed there, so search engines don't see hundreds of empty pages.
    for (const m of MAIN_AREAS)
      for (const pl of m.places)
        if (pgs.some((p) => inPlace(p, pl))) pages.push({ url: `${SITE_URL}${areaPath(m.name, pl)}`, changeFrequency: "daily", priority: 0.7 });
    for (const p of pgs) pages.push({ url: `${SITE_URL}${p.path}`, lastModified: p.vacancy_updated_at, changeFrequency: "daily", priority: 0.8 });
  } catch (err) {
    // If the database can't be reached, still serve the main pages.
    console.error("sitemap: could not load PGs", err);
  }
  return pages;
}
