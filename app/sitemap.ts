import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { liveListings } from "@/lib/listings";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "hourly", priority: 1 },
    { url: `${SITE_URL}/owner/signup`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];
  try {
    const pgs = await liveListings();
    for (const p of pgs) pages.push({ url: `${SITE_URL}/pg/${p.id}`, lastModified: p.vacancy_updated_at, changeFrequency: "daily", priority: 0.8 });
  } catch {
    // If the database can't be reached, still serve the main pages.
  }
  return pages;
}
