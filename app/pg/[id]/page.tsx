import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pgById, vacanciesFor, toListing, statusOf, isLive, isStale } from "@/lib/listings";
import { currentManager, isAdmin } from "@/lib/session";
import { inr, isUuid } from "@/lib/format";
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

async function load(id: string) {
  if (!isUuid(id)) return null;
  const pg = await pgById(id);
  if (!pg) return null;
  const live = isLive(statusOf(pg));
  if (!live) {
    // Owners and the admin can still preview a hidden PG.
    const me = await currentManager();
    if (!(me && me.id === pg.manager_id) && !(await isAdmin())) return null;
  }
  const [vac, reviews] = await Promise.all([vacanciesFor([pg.id]), reviewsFor(pg.id)]);
  return { listing: toListing(pg, vac.get(pg.id) ?? []), live, reviews };
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const data = await load((await params).id);
  if (!data) return { title: "PG not found" };
  const l = data.listing;
  return {
    title: `${l.name}, ${l.areaLabel}`,
    description: `${l.gender} PG in ${l.areaLabel}, Bangalore. See free beds, rent and photos.`,
    alternates: { canonical: `/pg/${l.id}` },
    openGraph: l.photos[0] ? { images: [l.photos[0]] } : undefined,
  };
}

export default async function PgPage({ params }: { params: Promise<{ id: string }> }) {
  const data = await load((await params).id);
  if (!data) notFound();
  const { listing: p, live, reviews } = data;
  const token = live && reviews.ready ? await formToken(p.id) : "";
  const turnstile = env.turnstile();
  const beds = p.vacancies.reduce((a, v) => a + v.beds_free, 0);
  const stale = isStale(p.vacancy_updated_at);
  const fresh = Date.now() - new Date(p.vacancy_updated_at).getTime() < 86400000;
  const mapUrl = p.lat != null && p.lng != null ? `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}` : null;

  return (
    <>
      <AutoRefresh seconds={REFRESH_SECONDS} />
      {live && <TrackView pg={p.id} />}
      <div className="wrap" style={{ marginTop: 18 }}>
        <Link href="/" className="btn ghost small">← All PGs</Link>
        {!live && <p className="msg warn" style={{ marginTop: 10 }}>Preview: this PG is not shown to the public right now.</p>}
        <div className="pgpage" style={{ marginTop: 14 }}>
          <div className="g-gal">
            <Gallery photos={p.photos} name={p.name} />
          </div>

          <div className="g-info card pad stack">
            <div>
              <span className={`tag g-${p.gender}`} style={{ position: "static", display: "inline-block" }}>{p.gender}</span>
              <h1 style={{ fontSize: "clamp(24px, 6vw, 30px)", marginTop: 8 }}>{p.name}</h1>
              <p className="muted" style={{ marginTop: 4 }}>{[p.address, p.landmark, p.areaLabel].filter(Boolean).join(" · ")}</p>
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
            </div>

            <div className="desk-contact"><ContactButtons pg={p.id} phone={p.phone} whatsapp={p.whatsapp} name={p.name} /></div>
            <p className="tiny muted">FindPG lists PGs but doesn't visit them. Check the room and agreement in person before you pay anything.</p>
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
                        <TimeAgo iso={r.created_at} />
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
