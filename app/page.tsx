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
      <Browse
        listings={listings}
        serverNow={now}
        stats={{ totalBeds, withBeds, today, area: DEFAULT_AREA }}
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

      <section className="band owners">
        <div className="wrap">
          <div>
            <h2>Run a PG in {DEFAULT_AREA}? List it free</h2>
            <p className="muted" style={{ marginTop: 10 }}>
              Add photos, keep your free beds up to date with one tap, and get calls and WhatsApp messages from people looking nearby.
            </p>
            <p className="big" style={{ marginTop: 14 }}><small className="pre">just </small>₹{MONTHLY_FEE}<small> / PG / month after {FREE_MONTHS} free months</small></p>
            <Link href="/owner/signup" className="btn dark" style={{ marginTop: 14 }}>List your PG</Link>
          </div>
          <div className="steps">
            <div className="step"><i>1</i><h3>Sign up</h3><p className="note">With your phone number and a password.</p></div>
            <div className="step"><i>2</i><h3>Add your PG</h3><p className="note">Photos, rooms, rent and beds free. It goes live straight away.</p></div>
            <div className="step"><i>3</i><h3>Update beds</h3><p className="note">Tap + or − when a bed fills or frees up.</p></div>
            <div className="step"><i>4</i><h3>Pay just ₹{MONTHLY_FEE}</h3><p className="note">After {FREE_MONTHS} free months, scan the QR on your dashboard.</p></div>
          </div>
        </div>
      </section>
    </>
  );
}
