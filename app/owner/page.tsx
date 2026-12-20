import Link from "next/link";
import { requireManager } from "@/lib/session";
import { db } from "@/lib/db";
import { GOOD_PHOTOS } from "@/lib/details";
import { quickLink } from "@/lib/quick";
import { historyFor, kindLabel } from "@/lib/history";
import { pgColumns, type PgRow, vacanciesFor, statusOf, isStale, statsFor, sumStats } from "@/lib/listings";
import { inr, istMonth, prettyPhone } from "@/lib/format";
import { STALE_DAYS } from "@/lib/constants";
import { changeBeds, confirmBeds, markFull, logout, deletePg } from "./actions";
import { ChangePasswordForm } from "@/components/OwnerForms";
import TimeAgo from "@/components/TimeAgo";
import Submit from "@/components/Submit";
import ConfirmButton from "@/components/ConfirmButton";

export const metadata = { title: "Your dashboard", robots: { index: false } };
export const dynamic = "force-dynamic";

function StatusBadge({ pg }: { pg: PgRow }) {
  return statusOf(pg) === "live"
    ? <span className="badge ok">Live on FindPG · free</span>
    : <span className="badge bad">Hidden by FindPG</span>;
}

export default async function Dashboard() {
  const me = await requireManager();
  const { data } = await db().from("pgs").select(await pgColumns()).eq("manager_id", me.id).order("created_at");
  const pgs = (data ?? []) as unknown as PgRow[];
  const ids = pgs.map((p) => p.id);
  const [vac, stats, links, hist] = await Promise.all([vacanciesFor(ids), statsFor(ids), Promise.all(pgs.map((p) => quickLink(p))), historyFor(ids)]);
  const month = istMonth();

  return (
    <div className="wrap">
      <div className="dash-head">
        <div>
          <h1 style={{ fontSize: 26 }}>Hi {me.name.split(" ")[0]}</h1>
          <p className="muted small">Logged in as {prettyPhone(me.phone)}</p>
        </div>
        <div className="row">
          <Link href="/owner/pg/new" className="btn primary">+ Add a PG</Link>
          <form action={logout}><Submit className="btn" pendingText="…">Log out</Submit></form>
        </div>
      </div>

      {!pgs.length && (
        <div className="card pad stack" style={{ textAlign: "center" }}>
          <h2>Add your first PG</h2>
          <p className="muted">It goes live on FindPG straight away. Listing is free.</p>
          <div><Link href="/owner/pg/new" className="btn amber">Add your PG</Link></div>
        </div>
      )}

      {pgs.length > 0 && (
        <p className="msg ok" style={{ marginBottom: 16 }}>
          <b>Keep your free beds live.</b> Tap + or − the moment a bed opens or fills. If nothing changed, tap "Beds are the same" once a week, or your PG moves down the list after {STALE_DAYS} days.
        </p>
      )}

      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 330px), 1fr))" }}>
        {pgs.map((pg, i) => {
          const link = links[i];
          const rooms = vac.get(pg.id) ?? [];
          const free = rooms.reduce((a, v) => a + v.beds_free, 0);
          const stale = isStale(pg.vacancy_updated_at);
          const m = sumStats(stats, pg.id, month);
          const all = sumStats(stats, pg.id);
          return (
            <div key={pg.id} className="card pad stack">
              <div className="row between" style={{ alignItems: "flex-start" }}>
                <div>
                  <h2 style={{ fontSize: 19 }}>{pg.name}</h2>
                  <div style={{ marginTop: 6 }}><StatusBadge pg={pg} /></div>
                </div>
                <span className={`badge ${free > 0 ? "ok" : ""}`}>{free} free</span>
              </div>

              <div>
                {rooms.sort((a, b) => a.sort - b.sort).map((v) => (
                  <div key={v.id} className="vac-row">
                    <div>
                      <b>{v.sharing} sharing</b>
                      <p className="small muted">{inr(v.rent)} / month · {v.roommates}</p>
                    </div>
                    <div className="stepper" aria-label={`${v.sharing} beds free`}>
                      <form action={changeBeds}>
                        <input type="hidden" name="vacancy" value={v.id} /><input type="hidden" name="delta" value="-1" />
                        <button type="submit" aria-label={`One fewer ${v.sharing} bed free`} disabled={v.beds_free === 0}>−</button>
                      </form>
                      <span className="n" aria-live="polite">{v.beds_free}</span>
                      <form action={changeBeds}>
                        <input type="hidden" name="vacancy" value={v.id} /><input type="hidden" name="delta" value="1" />
                        <button type="submit" aria-label={`One more ${v.sharing} bed free`}>+</button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>

              <p className={`updated${stale ? "" : " fresh"}`}>
                <span className={`live-dot${stale ? " grey" : ""}`} aria-hidden="true" />
                <TimeAgo iso={pg.vacancy_updated_at} prefix="Vacancy updated " />
              </p>
              {stale && <p className="stale-note">Not updated for over {STALE_DAYS} days, so your PG is shown lower with an "out of date" note.</p>}

              <div className="row">
                <form action={confirmBeds}>
                  <input type="hidden" name="id" value={pg.id} />
                  <Submit className="btn small green" pendingText="Saving…">✓ Beds are the same</Submit>
                </form>
                {free > 0 && (
                  <form action={markFull}>
                    <input type="hidden" name="id" value={pg.id} />
                    <ConfirmButton className="btn small" message={`Mark every room in ${pg.name} as full?`}>Mark all full</ConfirmButton>
                  </form>
                )}
              </div>

              {pg.photos.length < GOOD_PHOTOS && (
                <p className="msg warn small">Only {pg.photos.length} photo{pg.photos.length === 1 ? "" : "s"}. Add a room, a bed, the bathroom and the building: PGs with real room photos get far more calls.</p>
              )}

              {link && (
                <details>
                  <summary className="small" style={{ cursor: "pointer", fontWeight: 600 }}>Update beds without logging in</summary>
                  <p className="small muted" style={{ marginTop: 6 }}>Save this link on your phone. It opens a page where you change free beds in one tap, with no password. Keep it to yourself.</p>
                  <div className="row" style={{ marginTop: 8 }}>
                    <a className="btn small green" href={`https://wa.me/91${me.phone}?text=${encodeURIComponent(`My FindPG link to update free beds at ${pg.name}: ${link}`)}`} target="_blank" rel="noopener noreferrer">Send it to my WhatsApp</a>
                    <a className="btn small" href={link}>Open it</a>
                  </div>
                </details>
              )}

              <div>
                <p className="tiny muted" style={{ marginBottom: 6 }}>Enquiries this month (all time)</p>
                <div className="stats">
                  <div><b>{m.views}</b><span>Views ({all.views})</span></div>
                  <div><b>{m.calls}</b><span>Calls ({all.calls})</span></div>
                  <div><b>{m.whatsapps}</b><span>WhatsApp ({all.whatsapps})</span></div>
                </div>
              </div>

              {(hist.get(pg.id) ?? []).length > 0 && (
                <details>
                  <summary className="small" style={{ cursor: "pointer", fontWeight: 600 }}>Recent bed updates</summary>
                  <ul className="small" style={{ listStyle: "none", padding: 0, marginTop: 6, display: "grid", gap: 4 }}>
                    {(hist.get(pg.id) ?? []).map((h, k) => (
                      <li key={k} className="row between"><span>{kindLabel(h.kind)} · {h.beds_free} free</span><TimeAgo iso={h.created_at} /></li>
                    ))}
                  </ul>
                </details>
              )}

              <div className="row">
                <Link href={`/owner/pg/${pg.id}`} className="btn small">Edit details & photos ({pg.photos.length})</Link>
                <Link href={`/pg/${pg.id}`} className="btn small">View on site</Link>
                <form action={deletePg}>
                  <input type="hidden" name="id" value={pg.id} />
                  <ConfirmButton message={`Remove ${pg.name} from FindPG?\n\nThe listing, its photos and its enquiry counts are deleted for good. This can't be undone.`}>Remove PG</ConfirmButton>
                </form>
              </div>
            </div>
          );
        })}
      </div>

      <details className="card pad" style={{ marginTop: 22 }}>
        <summary style={{ cursor: "pointer", fontWeight: 700 }}>Change password</summary>
        <div style={{ marginTop: 14 }}><ChangePasswordForm /></div>
      </details>
    </div>
  );
}
