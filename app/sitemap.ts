import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { liveListings } from "@/lib/listings";
import { MAIN_AREAS, areaPath } from "@/lib/areas";
import { inPlace } from "@/lib/match";
import { GUIDES } from "@/lib/guides";

// Built on each request, so new PGs and areas show up straight away.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "hourly", priority: 1 },
    { url: `${SITE_URL}/guides`, changeFrequency: "monthly", priority: 0.7 },
    ...GUIDES.map((g) => ({ url: `${SITE_URL}/guides/${g.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/owner/signup`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/contact`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];
  try {
    const pgs = await liveListings();
    // Area and place pages only once a PG is listed there; empty ones are marked noindex.
    for (const m of MAIN_AREAS)
      if (pgs.some((p) => p.mainArea === m.name)) pages.push({ url: `${SITE_URL}${areaPath(m.name)}`, changeFrequency: "daily", priority: 0.9 });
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
