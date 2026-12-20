import "server-only";
import { createHmac } from "node:crypto";
import { after } from "next/server";
import { env } from "./env";
import { SITE_URL, SITE_HOST } from "./site";
import { liveListings } from "./listings";
import { areaPath, cityHome } from "./areas";

/**
 * IndexNow tells Bing (and other engines that use it) the moment a PG page or its area page
 * changes. Google doesn't use IndexNow; it reads the sitemap. The key is public by design and
 * is worked out from SESSION_SECRET, so there's nothing extra to set up.
 */
export function indexNowKey(): string | null {
  try {
    return createHmac("sha256", env.sessionSecret()).update("findpg-indexnow").digest("hex").slice(0, 32);
  } catch {
    return null;
  }
}

const recent = new Map<string, number>();

/** Pages that change when this PG changes: the PG itself, its area and place pages, and its city's home. */
export async function pagesForPg(pgId: string): Promise<string[]> {
  const p = (await liveListings()).find((x) => x.id === pgId);
  if (!p) return [];
  return [p.path, areaPath(p.mainArea, undefined, p.city), ...(p.place ? [areaPath(p.mainArea, p.place, p.city)] : []), cityHome(p.city)];
}

/** After the response is sent, tell IndexNow about these pages (or this PG's pages). Production only; best-effort. */
export function pingIndexNow(input: { pgId?: string; paths?: string[] }) {
  if (process.env.VERCEL_ENV !== "production") return;
  const key = indexNowKey();
  if (!key) return;
  after(async () => {
    try {
      const paths = [...(input.paths ?? []), ...(input.pgId ? await pagesForPg(input.pgId) : [])];
      const now = Date.now();
      // The same page at most once every 10 minutes, so a run of + taps sends one ping.
      const fresh = [...new Set(paths)].filter((p) => now - (recent.get(p) ?? 0) > 600000);
      if (!fresh.length) return;
      for (const p of fresh) recent.set(p, now);
      await fetch("https://api.indexnow.org/indexnow", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ host: SITE_HOST, key, keyLocation: `${SITE_URL}/indexnow-key.txt`, urlList: fresh.map((p) => `${SITE_URL}${p}`) }),
        signal: AbortSignal.timeout(5000),
      });
    } catch (err) {
      console.error("IndexNow ping failed", err);
    }
  });
}
