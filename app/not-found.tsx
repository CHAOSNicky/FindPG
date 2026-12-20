import Link from "next/link";
import { liveListings } from "@/lib/listings";
import { areaPath, cityHome, CITIES } from "@/lib/areas";

export const metadata = { title: "Page not found", robots: { index: false, follow: true } };

/** A real 404, with a search box and the areas that have PGs, so nobody lands on a dead end. */
export default async function NotFound() {
  let areas: { city: string; main: string; count: number }[] = [];
  try {
    const counts = new Map<string, { city: string; main: string; count: number }>();
    for (const p of await liveListings()) {
      const k = `${p.city}|${p.mainArea}`;
      counts.set(k, { city: p.city, main: p.mainArea, count: (counts.get(k)?.count ?? 0) + 1 });
    }
    areas = [...counts.values()].sort((a, b) => b.count - a.count).slice(0, 8);
  } catch { /* still show the page */ }
  return (
    <div className="narrow card pad stack" style={{ textAlign: "center", marginTop: 24 }}>
      <h1 style={{ fontSize: 24 }}>Page not found</h1>
      <p className="muted">This page doesn&apos;t exist, or the PG is no longer listed.</p>
      <form action="/" method="get" role="search" className="row" style={{ gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
        <label className="sr" htmlFor="nf-q">Search PGs</label>
        <input id="nf-q" name="q" type="search" placeholder="Search an area, landmark or PG name" style={{ flex: "1 1 220px" }} />
        <button type="submit" className="btn primary">Search</button>
      </form>
      {areas.length > 0 && (
        <p className="small"><b>Areas with PGs:</b>{" "}
          {areas.map((a, i) => <span key={a.city + a.main}>{i > 0 && " · "}<Link href={areaPath(a.main, undefined, a.city)}>{a.main}</Link></span>)}
        </p>
      )}
      <p className="row" style={{ gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
        {CITIES.map((c) => <Link key={c} className="btn ghost small" href={cityHome(c)}>PGs in {c}</Link>)}
        <Link className="btn ghost small" href="/guides">Guides</Link>
      </p>
    </div>
  );
}
