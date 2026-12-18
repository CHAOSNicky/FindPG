import Link from "next/link";
import { liveListings, isStale } from "@/lib/listings";
import { DEFAULT_AREA, REFRESH_SECONDS, MONTHLY_FEE, FREE_MONTHS } from "@/lib/constants";
import Browse from "@/components/Browse";
import AutoRefresh from "@/components/AutoRefresh";
import TimeAgo from "@/components/TimeAgo";
import { setupHint } from "@/lib/health";
import type { Listing } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Home() {
  let listings: Listing[];
  try {
    listings = await liveListings();
  } catch (err) {
    console.error("FindPG home: could not load listings", err);
    return (
      <section className="wrap" style={{ marginTop: 40 }}>
        <div className="card pad stack">
          <h1>FindPG is almost ready</h1>
          <p className="muted">The site is running but can't load PGs yet.</p>
          <p><b>Setup check:</b> {setupHint(err)}</p>
        </div>
      </section>
    );
  }
  const now = Date.now();
  const beds = (p: (typeof listings)[number]) => p.vacancies.reduce((a, v) => a + v.beds_free, 0);
  const totalBeds = listings.reduce((a, p) => a + beds(p), 0);
  const withBeds = listings.filter((p) => beds(p) > 0).length;
  const today = listings.filter((p) => now - new Date(p.vacancy_updated_at).getTime() < 86400000).length;
  const latest = listings
    .filter((p) => beds(p) > 0 && !isStale(p.vacancy_updated_at, now))
    .slice(0, 10); // already newest first

  return (
    <>
      <AutoRefresh seconds={REFRESH_SECONDS} />
      <section className="hero">
        <div className="wrap">
          <p className="row small" style={{ color: "#d9e2f5", fontWeight: 600 }}>
            <span className="live-dot" aria-hidden="true" /> Live vacancies · {DEFAULT_AREA}, Bangalore
          </p>
          <h1 style={{ marginTop: 10 }}>Find a PG with a bed <em>free right now</em></h1>
          <p className="lead">PG managers update their free beds here as rooms open up, so you only call PGs that have space.</p>
          <div className="counters">
            <div className="counter"><b>{totalBeds}</b><span>beds free now</span></div>
            <div className="counter"><b>{withBeds}</b><span>PGs with space</span></div>
            <div className="counter"><b>{today}</b><span>updated in the last 24 hours</span></div>
          </div>
        </div>
        <div style={{ height: 26 }} />
      </section>

      <Browse
        listings={listings}
        serverNow={now}
        ticker={latest.length > 0 && (
          <div className="ticker card" aria-label="Latest vacancy updates">
            <div className="tickrow">
              <span className="label"><span className="live-dot" aria-hidden="true" />Latest updates</span>
              {latest.map((p) => (
                <Link key={p.id} href={`/pg/${p.id}`} className="tick">
                  {p.name}: <b>{beds(p)} free</b> · <TimeAgo iso={p.vacancy_updated_at} />
                </Link>
              ))}
            </div>
          </div>
        )}
      />

      <section className="wrap" style={{ marginTop: 44 }}>
        <div className="card pad row between" style={{ gap: 18 }}>
          <div className="stack" style={{ maxWidth: 640 }}>
            <h2>Run a PG in {DEFAULT_AREA}?</h2>
            <p className="muted">
              List it free for the first {FREE_MONTHS} months, then just ₹{MONTHLY_FEE} a month. Add photos, update your free
              beds with one tap, and get calls and WhatsApp messages from people looking nearby.
            </p>
          </div>
          <Link href="/owner/signup" className="btn amber">List your PG</Link>
        </div>
      </section>
    </>
  );
}
