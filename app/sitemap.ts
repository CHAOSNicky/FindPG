import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { liveListings } from "@/lib/listings";
import { CITIES, DEFAULT_CITY, areaPath, areasOf, cityHome } from "@/lib/areas";
import { inPlace } from "@/lib/match";
import { GUIDES } from "@/lib/guides";
import type { Listing } from "@/lib/types";

// Built on each request, so new PGs and areas show up straight away.
export const dynamic = "force-dynamic";

/** Freshest vacancy update among these PGs: the real time the page last changed. */
const newest = (pgs: Listing[]) => pgs.reduce<string | undefined>((a, p) => (!a || p.vacancy_updated_at > a ? p.vacancy_updated_at : a), undefined);
const guideDay = (d: string) => { const t = new Date(`${d} 12:00 UTC`); return Number.isNaN(t.getTime()) ? undefined : t.toISOString(); };

/**
 * Only pages worth finding: the home page, guides, the plain info pages, and city, area,
 * place and PG pages that have at least one live PG. Empty areas join as soon as a PG is listed.
 * Below 50,000 addresses one file is enough; past that, split this by city with generateSitemaps.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [];
  let all: Listing[] = [];
  try {
    all = await liveListings();
  } catch (err) {
    // If the database can't be reached, still serve the main pages.
    console.error("sitemap: could not load PGs", err);
  }
  const home = all.filter((p) => p.city === DEFAULT_CITY);
  pages.push({ url: `${SITE_URL}/`, lastModified: newest(home), changeFrequency: "hourly", priority: 1 });
  pages.push({ url: `${SITE_URL}/guides`, lastModified: GUIDES.map((g) => guideDay(g.updated)).filter(Boolean).sort().pop(), changeFrequency: "monthly", priority: 0.7 });
  for (const g of GUIDES) pages.push({ url: `${SITE_URL}/guides/${g.slug}`, lastModified: guideDay(g.updated), changeFrequency: "monthly", priority: 0.7 });
  for (const path of ["/about", "/owner/signup", "/contact", "/privacy", "/terms"])
    pages.push({ url: `${SITE_URL}${path}`, changeFrequency: path === "/owner/signup" ? "monthly" : "yearly", priority: path === "/owner/signup" ? 0.5 : 0.3 });

  for (const city of CITIES) {
    const pgs = all.filter((p) => p.city === city);
    if (city !== DEFAULT_CITY && pgs.length) pages.push({ url: `${SITE_URL}${cityHome(city)}`, lastModified: newest(pgs), changeFrequency: "hourly", priority: 0.9 });
    for (const m of areasOf(city)) {
      const inMain = pgs.filter((p) => p.mainArea === m.name);
      if (!inMain.length) continue;
      pages.push({ url: `${SITE_URL}${areaPath(m.name, undefined, city)}`, lastModified: newest(inMain), changeFrequency: "daily", priority: 0.9 });
      for (const pl of m.places) {
        const inPl = inMain.filter((p) => inPlace(p, pl));
        if (inPl.length) pages.push({ url: `${SITE_URL}${areaPath(m.name, pl, city)}`, lastModified: newest(inPl), changeFrequency: "daily", priority: 0.7 });
      }
    }
  }
  for (const p of all) pages.push({ url: `${SITE_URL}${p.path}`, lastModified: p.vacancy_updated_at, changeFrequency: "daily", priority: 0.8 });
  return pages;
}
