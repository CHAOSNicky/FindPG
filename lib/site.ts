/**
 * The site's public address, used for canonical links, the sitemap and robots.txt.
 * Set NEXT_PUBLIC_SITE_URL in Vercel to change it (no trailing slash).
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.findpg.online").replace(/\/+$/, "");
export const SITE_HOST = new URL(SITE_URL).host;
