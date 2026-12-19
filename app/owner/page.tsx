import Link from "next/link";
import { requireManager } from "@/lib/session";
import { db } from "@/lib/db";
import { PG_COLUMNS, type PgRow, vacanciesFor, statusOf, isStale, statsFor, sumStats, paymentQrUrl } from "@/lib/listings";
import { daysLeft, inr, istMonth, prettyPhone, shortDate } from "@/lib/format";
import { MONTHLY_FEE, STALE_DAYS } from "@/lib/constants";
import { changeBeds, confirmBeds, markFull, logout, deletePg } from "./actions";
import { ChangePasswordForm } from "@/components/OwnerForms";
import TimeAgo from "@/components/TimeAgo";
import Submit from "@/components/Submit";
import ConfirmButton from "@/components/ConfirmButton";

export const metadata = { title: "Your dashboard" };
export const dynamic = "force-dynamic";

function StatusBadge({ pg }: { pg: PgRow }) {
  const s = statusOf(pg);
  if (s === "free") return <span className="badge ok">Live · free for {daysLeft(pg.free_until)} more days</span>;
  if (s === "paid") return <span className="badge ok">Live · paid till {shortDate(pg.paid_until)}</span>;
  if (s === "hidden") return <span className="badge bad">Hidden by FindPG</span>;
  return <span className="badge bad">Hidden · payment due</span>;
}

export default async function Dashboard() {
  const me = await requireManager();
  const { data } = await db().from("pgs").select(PG_COLUMNS).eq("manager_id", me.id).order("created_at");
  const pgs = (data ?? []) as PgRow[];
  const ids = pgs.map((p) => p.id);
  const [vac, stats, qr] = await Promise.all([vacanciesFor(ids), statsFor(ids), paymentQrUrl()]);
  const month = istMonth();
  const anyDue = pgs.some((p) => statusOf(p) === "unpaid");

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
          <p className="muted">It goes live on FindPG straight away, free for the first 2 months.</p>
          <div><Link href="/owner/pg/new" className="btn amber">Add your PG</Link></div>
        </div>
      )}

      {pgs.length > 0 && (
        <p className="msg ok" style={{ marginBottom: 16 }}>
          <b>Keep your free beds live.</b> Tap + or − the moment a bed opens or fills. If nothing changed, tap "Beds are the same" once a week, or your PG moves down the list after {STALE_DAYS} days.
        </p>
      )}

      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 330px), 1fr))" }}>
        {pgs.map((pg) => {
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

              <div>
                <p className="tiny muted" style={{ marginBottom: 6 }}>Enquiries this month (all time)</p>
                <div className="stats">
                  <div><b>{m.views}</b><span>Views ({all.views})</span></div>
                  <div><b>{m.calls}</b><span>Calls ({all.calls})</span></div>
                  <div><b>{m.whatsapps}</b><span>WhatsApp ({all.whatsapps})</span></div>
                </div>
              </div>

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

      {pgs.length > 0 && (
        <div className="card pad" style={{ marginTop: 22 }}>
          <div className="row" style={{ alignItems: "flex-start", gap: 22 }}>
            <div className="stack grow" style={{ minWidth: "min(100%, 260px)" }}>
              <h2 style={{ fontSize: 19 }}>Payment</h2>
              {anyDue && <p className="msg err">A PG of yours is hidden because its payment is due. Pay to bring it back.</p>}
              <p>
                Each PG is free for its first 2 months, then just <b>₹{MONTHLY_FEE} a month</b>. Scan the QR with any UPI app and
                put your PG name in the payment note. We check payments by hand and mark your PG paid, usually within a day.
              </p>
              <table className="tbl stackable">
                <thead><tr><th>PG</th><th>Free until</th><th>Paid until</th></tr></thead>
                <tbody>
                  {pgs.map((p) => (
                    <tr key={p.id}><td data-l="PG"><b>{p.name}</b></td><td data-l="Free until">{shortDate(p.free_until)}</td><td data-l="Paid until">{shortDate(p.paid_until)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            {qr ? <img className="qr" style={{ marginInline: "auto" }} src={qr} alt="FindPG UPI payment QR code" /> : <p className="muted small">The payment QR will show here soon.</p>}
          </div>
        </div>
      )}

      <details className="card pad" style={{ marginTop: 22 }}>
        <summary style={{ cursor: "pointer", fontWeight: 700 }}>Change password</summary>
        <div style={{ marginTop: 14 }}><ChangePasswordForm /></div>
      </details>
    </div>
  );
}
