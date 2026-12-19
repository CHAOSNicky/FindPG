import Link from "next/link";
import { liveListings, isStale } from "@/lib/listings";
import { REGION, REFRESH_SECONDS } from "@/lib/constants";
import Browse, { TOTALS_FROM } from "@/components/Browse";
import AutoRefresh from "@/components/AutoRefresh";
import TimeAgo from "@/components/TimeAgo";
import { setupHint } from "@/lib/health";
import { formToken } from "@/lib/reviews";
import { inPlace } from "@/lib/match";
import type { Listing } from "@/lib/types";

/** The home page and every area page: hero, filters and live listings. */
export default async function ListingsPage({ main, place }: { main?: string; place?: string }) {
  let listings: Listing[];
  try {
    listings = await liveListings();
  } catch (err) {
    console.error("FindPG: could not load listings", err);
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
  const beds = (p: Listing) => p.vacancies.reduce((a, v) => a + v.beds_free, 0);
  // Totals and the ticker cover the area this page is about.
  const here = listings.filter((p) => (!main || p.mainArea === main) && (!place || inPlace(p, place)));
  const totalBeds = here.reduce((a, p) => a + beds(p), 0);
  const withBeds = here.filter((p) => beds(p) > 0).length;
  const today = here.filter((p) => now - new Date(p.vacancy_updated_at).getTime() < 86400000).length;
  const latest = here.filter((p) => beds(p) > 0 && !isStale(p.vacancy_updated_at, now)).slice(0, 10); // newest first
  const where = place ? `${place}, ${main}` : main || REGION;

  return (
    <>
      <AutoRefresh seconds={REFRESH_SECONDS} />
      <Browse
        listings={listings}
        serverNow={now}
        waitToken={await formToken("waitlist")}
        initialMain={main}
        initialPlace={place}
        heading={main ? <h1>PGs in {where} with a bed <em>free right now</em></h1> : undefined}
        stats={{ totalBeds, withBeds, today, area: place || main || REGION, showTotals: listings.length >= TOTALS_FROM, latest: here[0]?.vacancy_updated_at ?? listings[0]?.vacancy_updated_at ?? null }}
        ticker={latest.length > 0 && (
          <div className="ticker card" aria-label="Latest vacancy updates">
            <div className="tickrow">
              <span className="label"><span className="live-dot" aria-hidden="true" />Latest updates</span>
              {latest.map((p) => (
                <Link key={p.id} href={p.path} className="tick">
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
            <h2>Run a PG in {main || REGION}? List it for FREE</h2>
            <p className="muted" style={{ marginTop: 10 }}>
              Add photos, keep your free beds up to date with one tap, and get calls and WhatsApp messages from people looking nearby.
            </p>
            <p className="big" style={{ marginTop: 14 }}>FREE<small> No fees, no subscription, no commission.</small></p>
            <Link href="/owner/signup" className="btn dark" style={{ marginTop: 14 }}>List your PG</Link>
            <p className="small" style={{ marginTop: 10 }}>Already listed? <Link href="/owner/login">Log in</Link></p>
          </div>
          <div className="steps">
            <div className="step"><i>1</i><h3>Sign up</h3><p className="note">With your phone number and a password.</p></div>
            <div className="step"><i>2</i><h3>Add your PG</h3><p className="note">Photos, rooms, rent and beds free. It goes live straight away.</p></div>
            <div className="step"><i>3</i><h3>Update beds</h3><p className="note">Tap + or − when a bed fills or frees up.</p></div>
            <div className="step"><i>4</i><h3>Get enquiries</h3><p className="note">Calls and WhatsApp messages come straight to you. No middleman.</p></div>
          </div>
        </div>
      </section>
    </>
  );
}
