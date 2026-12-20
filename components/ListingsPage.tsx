import Link from "next/link";
import { liveListings, isStale } from "@/lib/listings";
import { REFRESH_SECONDS } from "@/lib/constants";
import Browse, { TOTALS_FROM } from "@/components/Browse";
import AutoRefresh from "@/components/AutoRefresh";
import TimeAgo from "@/components/TimeAgo";
import { setupHint } from "@/lib/health";
import { formToken } from "@/lib/reviews";
import { inPlace } from "@/lib/match";
import type { Listing } from "@/lib/types";
import Ads, { ADS_MIN_LISTINGS } from "@/components/Ads";
import { DEFAULT_CITY, areaPath, findMain, nearestAreas } from "@/lib/areas";
import { GUIDES } from "@/lib/guides";
import { Breadcrumbs, JsonLd, ORG, WEBSITE, abs, breadcrumbLd, crumbsFor } from "@/lib/seo";
import { areasOf } from "@/lib/areas";

/** The home page and every area page: hero, filters and live listings. */
export default async function ListingsPage({ main, place, city = DEFAULT_CITY }: { main?: string; place?: string; city?: string }) {
  let listings: Listing[];
  try {
    listings = (await liveListings()).filter((p) => p.city === city);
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
  const where = place ? `${place}, ${main}` : main || city;
  const bangalore = city === DEFAULT_CITY;
  const hasPgs = (m: string, pl?: string) => listings.some((p) => p.mainArea === m && (!pl || inPlace(p, pl)));

  const mainInfo = main ? findMain(city, main) : undefined;
  const crumbs = main || !bangalore ? crumbsFor(city, main, place) : null;
  const withPgs = areasOf(city).filter((m) => hasPgs(m.name));
  const ld: object[] = [];
  if (!main && bangalore) ld.push(WEBSITE, ORG);
  if (crumbs) ld.push(breadcrumbLd(crumbs));
  if (here.length) ld.push({
    "@type": "ItemList",
    name: `PGs in ${where}`,
    numberOfItems: here.length,
    itemListElement: here.slice(0, 50).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(p.path), name: p.name })),
  });
  return (
    <>
      {ld.length > 0 && <JsonLd data={{ "@context": "https://schema.org", "@graph": ld }} />}
      {here.length >= ADS_MIN_LISTINGS && <Ads />}
      <AutoRefresh seconds={REFRESH_SECONDS} />
      <Browse
        listings={listings}
        city={city}
        serverNow={now}
        waitToken={await formToken("waitlist")}
        initialMain={main}
        initialPlace={place}
        crumbs={crumbs && <Breadcrumbs crumbs={crumbs} light />}
        heading={main ? <h1>PGs in {where} with a bed <em>free right now</em></h1> : undefined}
        stats={{ totalBeds, withBeds, today, area: place || main || city, showTotals: listings.length >= TOTALS_FROM, latest: here[0]?.vacancy_updated_at ?? null }}
        ticker={latest.length > 0 && (
          <div className="ticker card" aria-label="Latest vacancy updates">
            <span className="label"><span className="live-dot" aria-hidden="true" />Latest updates</span>
            <div className="tickrow">
              {latest.map((p) => (
                <Link key={p.id} href={p.path} className="tick">
                  <span className="tick-name">{p.name}</span>
                  <span className="tick-meta"><b>{beds(p)} free</b> · <TimeAgo iso={p.vacancy_updated_at} /></span>
                </Link>
              ))}
            </div>
          </div>
        )}
      />

      <section className="band">
        <div className="wrap info-cols">
          <div>
            <h2 style={{ fontSize: 20 }}>{main ? `Finding a PG in ${where}` : "How FindPG works"}</h2>
            {main && mainInfo ? (
              <>
                <p className="muted" style={{ marginTop: 8 }}>
                  {place
                    ? `${place} is part of ${main}, in ${bangalore ? `${mainInfo.region.toLowerCase()} Bangalore` : city}. PGs here show the beds that are free today, updated by their owners, with rent for each sharing type.`
                    : `${main} is in ${bangalore ? `${mainInfo.region.toLowerCase()} Bangalore` : city}. FindPG covers ${mainInfo.places.length} places in and around it, so you can narrow your search to the street or layout you want.`}
                </p>
                <p className="small" style={{ marginTop: 10 }}><b>Places in {main}:</b>{" "}
                  {/* Only places that already have PGs are links, so no link leads to an empty page. */}
                  {mainInfo.places.map((pl, i) => (
                    <span key={pl}>{i > 0 && ", "}{hasPgs(main, pl) ? <Link href={areaPath(main, pl, city)}>{pl}</Link> : pl}</span>
                  ))}
                </p>
                {(() => {
                  // Only nearby areas that already have PGs are linked.
                  const near = nearestAreas(main, city).filter((m) => hasPgs(m.name)).slice(0, 5);
                  return near.length > 0 && (
                    <p className="small" style={{ marginTop: 8 }}><b>Nearby areas:</b>{" "}
                      {near.map((m, i) => <span key={m.name}>{i > 0 && ", "}<Link href={areaPath(m.name, undefined, city)}>{m.name}</Link></span>)}
                    </p>
                  );
                })()}
              </>
            ) : (
              <>
              {withPgs.length > 0 && (
                <p className="small" style={{ marginTop: 8 }}><b>Areas with PGs listed in {city}:</b>{" "}
                  {withPgs.map((m, i) => <span key={m.name}>{i > 0 && ", "}<Link href={areaPath(m.name, undefined, city)}>PGs in {m.name}</Link></span>)}
                </p>
              )}
              <ul className="muted" style={{ marginTop: 8, paddingLeft: 18, display: "grid", gap: 6 }}>
                <li>PG owners list their PG for free and tap + or − when a bed opens or fills, so you see what&apos;s free today, not months ago.</li>
                <li>Every listing shows rent by sharing type, roommates, food, deposit and when the beds were last updated.</li>
                <li>Call or WhatsApp the PG straight from its page. No broker, no fee, no sign-up.</li>
                <li>No beds in your area yet? Leave your number and we&apos;ll message you when one opens.</li>
              </ul>
              </>
            )}
          </div>
          <div>
            <h2 style={{ fontSize: 20 }}>Guides</h2>
            <ul style={{ marginTop: 8, paddingLeft: 18, display: "grid", gap: 6 }}>
              {GUIDES.map((g) => <li key={g.slug}><Link href={`/guides/${g.slug}`}>{g.title}</Link></li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="band owners">
        <div className="wrap">
          <div>
            <h2>Run a PG in {main || (bangalore ? "Bangalore or Chennai" : city)}? List it for FREE</h2>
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
