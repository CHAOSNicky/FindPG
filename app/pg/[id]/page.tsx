import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { pgById, vacanciesFor, toListing, statusOf, isLive, isStale, liveSlugs } from "@/lib/listings";
import { areaPath, spellKey } from "@/lib/areas";
import ReportForm from "@/components/ReportForm";
import Ads from "@/components/Ads";
import { currentManager, isAdmin } from "@/lib/session";
import { inr, isUuid, shortDate } from "@/lib/format";
import { REFRESH_SECONDS, STALE_DAYS } from "@/lib/constants";
import Gallery from "@/components/Gallery";
import TimeAgo from "@/components/TimeAgo";
import AutoRefresh from "@/components/AutoRefresh";
import { ContactButtons, TrackView } from "@/components/Contact";
import Stars from "@/components/Stars";
import ReviewForm from "@/components/ReviewForm";
import { reviewsFor, formToken } from "@/lib/reviews";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

/** The address may be a PG's readable name ("sr-comforts-co-living-pg-mahadevapura") or its id. */
async function load(param: string) {
  const slugs = await liveSlugs();
  let id = param;
  if (!isUuid(param)) {
    id = [...slugs].find(([, slug]) => slug === param)?.[0] ?? "";
    if (!id) return null;
  }
  const pg = await pgById(id);
  if (!pg) return null;
  const slug = slugs.get(pg.id);
  const live = isLive(statusOf(pg));
  if (!live) {
    // Owners and the admin can still preview a hidden PG.
    const me = await currentManager();
    if (!(me && me.id === pg.manager_id) && !(await isAdmin())) return null;
  }
  const [vac, reviews] = await Promise.all([vacanciesFor([pg.id]), reviewsFor(pg.id)]);
  const listing = toListing(pg, vac.get(pg.id) ?? []);
  if (live && slug) listing.path = `/pg/${slug}`;
  return { listing, live, reviews, byId: isUuid(param) };
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const data = await load((await params).id);
  if (!data) return { title: "PG not found" };
  const l = data.listing;
  const beds = l.vacancies.reduce((a, v) => a + v.beds_free, 0);
  const rents = l.vacancies.map((v) => v.rent).filter((r) => r > 0);
  const from = rents.length ? ` from ${inr(Math.min(...rents))} a month` : "";
  const title = `${l.name}, ${l.areaLabel}, ${l.city}: ${beds > 0 ? `${beds} bed${beds === 1 ? "" : "s"} free` : "PG"}`;
  const description = `${l.gender} PG in ${l.areaLabel}, ${l.city}${from}. ${beds > 0 ? `${beds} bed${beds === 1 ? "" : "s"} free now.` : "Full right now."} See photos, rent and sharing, then call or WhatsApp the PG.`;
  return {
    title: { absolute: `${title} | FindPG` },
    description,
    alternates: { canonical: l.path },
    openGraph: { title, description, url: l.path },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function PgPage({ params }: { params: Promise<{ id: string }> }) {
  const data = await load((await params).id);
  if (!data) notFound();
  const { listing: p, live, reviews, byId } = data;
  // Old /pg/<id> links move to the readable address.
  if (byId && live && p.path !== `/pg/${p.id}`) permanentRedirect(p.path);
  const token = live && reviews.ready ? await formToken(p.id) : "";
  const reportToken = live ? await formToken(`report:${p.id}`) : "";
  const d = p.details;
  // Don't repeat "Mahadevapura" when the owner's address already says it.
  const addressHasArea = spellKey(`${p.address} ${p.landmark}`).includes(spellKey(p.mainArea));
  const rules: [string, string][] = [
    ["Meals", d.meals?.length ? d.meals.join(", ") : ""],
    ["Gate closes", d.curfew ?? ""],
    ["Notice period", d.notice ?? ""],
    ["Lock-in", d.lock_in ?? ""],
    ["Visitors", d.visitors ?? ""],
  ].filter((r): r is [string, string] => !!r[1]);
  const turnstile = env.turnstile();
  const beds = p.vacancies.reduce((a, v) => a + v.beds_free, 0);
  const stale = isStale(p.vacancy_updated_at);
  const fresh = Date.now() - new Date(p.vacancy_updated_at).getTime() < 86400000;
  const mapUrl = p.lat != null && p.lng != null ? `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}` : null;

  return (
    <>
      <AutoRefresh seconds={REFRESH_SECONDS} />
      {/* Ads only on PG pages with enough of their own content: several photos or a real description. */}
      {live && (p.photos.length >= 3 || p.about.length >= 150) && <Ads />}
      {live && <TrackView pg={p.id} />}
      <div className="wrap" style={{ marginTop: 18 }}>
        <div className="row" style={{ gap: 8 }}>
          <Link href="/" className="btn ghost small">← All PGs</Link>
          <Link href={areaPath(p.mainArea, undefined, p.city)} className="btn ghost small">PGs in {p.mainArea}</Link>
        </div>
        {!live && <p className="msg warn" style={{ marginTop: 10 }}>Preview: this PG is not shown to the public right now.</p>}
        <div className="pgpage" style={{ marginTop: 14 }}>
          <div className="g-gal">
            <Gallery photos={p.photos} name={p.name} />
          </div>

          <div className="g-info card pad stack">
            <div>
              <span className={`tag g-${p.gender}`} style={{ position: "static", display: "inline-block" }}>{p.gender}</span>
              <h1 style={{ fontSize: "clamp(24px, 6vw, 30px)", marginTop: 8 }}>{p.name}</h1>
              <p className="muted" style={{ marginTop: 4 }}>{[p.address, p.landmark, addressHasArea ? "" : p.areaLabel].filter(Boolean).join(" · ")}</p>
              <div className="trust">
                {d.confirmed_at && <span className="ok">✓ Owner confirmed by FindPG</span>}
                <span>On FindPG since {new Date(p.since).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}</span>
              </div>
              {mapUrl && <p className="small" style={{ marginTop: 6 }}><a href={mapUrl} target="_blank" rel="noopener noreferrer">Open in Google Maps</a></p>}
            </div>

            <div className="row" style={{ gap: 8 }}>
              <span className={`badge ${beds > 0 ? "ok" : ""}`}>{beds > 0 ? `${beds} bed${beds === 1 ? "" : "s"} free now` : "Full right now"}</span>
              <span className={`updated${fresh ? " fresh" : ""}`}>
                <span className={`live-dot${fresh ? "" : " grey"}`} aria-hidden="true" />
                <TimeAgo iso={p.vacancy_updated_at} prefix="Vacancy updated " />
              </span>
            </div>
            {stale && <p className="stale-note">Vacancy may be out of date: not updated for over {STALE_DAYS} days. Call to check.</p>}

            <table className="tbl stackable">
              <thead><tr><th>Sharing</th><th>Rent / month</th><th>Beds free</th><th>Roommates</th></tr></thead>
              <tbody>
                {p.vacancies.map((v) => (
                  <tr key={v.id}>
                    <td data-l="Sharing"><b>{v.sharing}</b></td>
                    <td data-l="Rent / month"><b>{inr(v.rent)}</b></td>
                    <td data-l="Beds free">{v.beds_free > 0 ? <b style={{ color: "var(--ok)" }}>{v.beds_free} free</b> : <span className="muted">Full</span>}</td>
                    <td data-l="Roommates">{v.roommates}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="facts">
              <div><small>Food</small><b>{p.food}</b></div>
              <div><small>Deposit</small><b>{p.deposit != null ? inr(p.deposit) : "Ask the PG"}</b></div>
              <div><small>Area</small><b>{p.areaLabel}</b></div>
              {rules.map(([k, v]) => <div key={k}><small>{k}</small><b>{v}</b></div>)}
            </div>

            <div className="desk-contact"><ContactButtons pg={p.id} phone={p.phone} whatsapp={p.whatsapp} name={p.name} /></div>
            <p className="tiny muted">{d.confirmed_at ? "FindPG called this owner to confirm the PG is real. " : ""}Visit the PG and check the room and agreement in person before you pay anything.</p>
            {live && <ReportForm pgId={p.id} token={reportToken} />}
          </div>

          <div className="g-more stack">
              {p.about && <div className="card pad"><h2 style={{ fontSize: 18 }}>About</h2><p style={{ marginTop: 8, whiteSpace: "pre-line" }}>{p.about}</p></div>}
              {p.amenities.length > 0 && (
                <div className="card pad">
                  <h2 style={{ fontSize: 18 }}>Amenities</h2>
                  <div className="beds" style={{ marginTop: 10 }}>{p.amenities.map((a) => <span key={a} className="bed">{a}</span>)}</div>
                </div>
              )}
              {reviews.ready && (
                <section id="reviews" className="card pad stack">
                  <div className="row between" style={{ alignItems: "baseline" }}>
                    <h2 style={{ fontSize: 18 }}>Reviews</h2>
                    {reviews.rating.count > 0 && (
                      <span className="rating-line"><Stars value={reviews.rating.avg} /> <b>{reviews.rating.avg.toFixed(1)}</b>
                        <span className="muted">({reviews.rating.count} review{reviews.rating.count === 1 ? "" : "s"})</span></span>
                    )}
                  </div>
                  {reviews.list.length === 0 && <p className="muted small">No reviews yet. Stayed here? Be the first to write one.</p>}
                  {reviews.list.map((r) => (
                    <article key={r.id} className="review">
                      <div className="row between">
                        <b>{r.name}</b>
                        <span className="small muted">{shortDate(r.created_at)}</span>
                      </div>
                      <Stars value={r.stars} size={15} />
                      <p style={{ whiteSpace: "pre-line", marginTop: 4 }}>{r.comment}</p>
                    </article>
                  ))}
                  {reviews.rating.count > reviews.list.length && <p className="tiny muted">Showing the newest {reviews.list.length} of {reviews.rating.count} reviews.</p>}
                  {live && <ReviewForm pgId={p.id} token={token} turnstileSiteKey={turnstile?.site} />}
                </section>
              )}
          </div>
        </div>
        <div className="bar-space" aria-hidden="true" />
      </div>
      <div className="mobile-contact">
        <ContactButtons pg={p.id} phone={p.phone} whatsapp={p.whatsapp} name={p.name} />
      </div>
    </>
  );
}
