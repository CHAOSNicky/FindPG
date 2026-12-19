import Link from "next/link";
import { requireAdmin } from "@/lib/session";
import { db } from "@/lib/db";
import { PG_COLUMNS, type PgRow, vacanciesFor, statusOf, isStale, statsFor, sumStats } from "@/lib/listings";
import { daysLeft, istMonth, prettyPhone, shortDate } from "@/lib/format";
import { MONTHLY_FEE } from "@/lib/constants";
import {
  adminLogout, markPaid, undoPayment, endFree, addFree, setHidden, adminDeletePg, setManagerBlocked, adminDeleteManager, adminDeleteReview,
} from "./actions";
import { ResetPassword } from "@/components/AdminForms";
import TimeAgo from "@/components/TimeAgo";
import Stars from "@/components/Stars";
import { recentReviews } from "@/lib/reviews";
import Submit from "@/components/Submit";
import ConfirmButton from "@/components/ConfirmButton";

export const metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

type ManagerRow = { id: string; name: string; phone: string; disabled: boolean; created_at: string };

const STATUS_LABEL = {
  free: <span className="badge ok">Live · free</span>,
  paid: <span className="badge ok">Live · paid</span>,
  unpaid: <span className="badge bad">Hidden · unpaid</span>,
  hidden: <span className="badge bad">Hidden by you</span>,
};

export default async function Admin({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  await requireAdmin();
  const show = (await searchParams).show ?? "all";
  const [{ data: pgData }, { data: mData }, { data: payData }] = await Promise.all([
    db().from("pgs").select(PG_COLUMNS).order("created_at", { ascending: false }),
    db().from("managers").select("id,name,phone,disabled,created_at").order("created_at", { ascending: false }),
    db().from("payments").select("pg_id,amount,created_at").order("created_at", { ascending: false }).limit(1000),
  ]);
  const allPgs = (pgData ?? []) as PgRow[];
  const managers = (mData ?? []) as ManagerRow[];
  const mById = new Map(managers.map((m) => [m.id, m]));
  const ids = allPgs.map((p) => p.id);
  const [vac, stats, reviews] = await Promise.all([vacanciesFor(ids), statsFor(ids), recentReviews()]);
  const month = istMonth();

  const counts = { free: 0, paid: 0, unpaid: 0, hidden: 0 };
  for (const p of allPgs) counts[statusOf(p)]++;
  const monthIncome = (payData ?? []).filter((p) => istMonth(new Date(p.created_at)) === month).reduce((a, p) => a + p.amount, 0);
  const leadsMonth = allPgs.reduce((a, p) => { const s = sumStats(stats, p.id, month); return a + s.calls + s.whatsapps; }, 0);
  const freeEndingSoon = allPgs.filter((p) => statusOf(p) === "free" && daysLeft(p.free_until) <= 7).length;

  const pgs = allPgs.filter((p) => {
    const s = statusOf(p);
    if (show === "due") return s === "unpaid" || (s === "free" && daysLeft(p.free_until) <= 7) || (s === "paid" && daysLeft(p.paid_until) <= 5);
    if (show === "hidden") return s === "unpaid" || s === "hidden";
    if (show === "stale") return isStale(p.vacancy_updated_at);
    return true;
  });

  return (
    <div className="wrap stack">
      <div className="dash-head">
        <h1 style={{ fontSize: 26 }}>FindPG admin</h1>
        <div className="row">
          <Link href="/admin/settings" className="btn small">Payment QR</Link>
          <form action={adminLogout}><Submit className="btn small" pendingText="…">Log out</Submit></form>
        </div>
      </div>

      <div className="kpis">
        <div className="card kpi"><b>{counts.free + counts.paid}</b><span>PGs live ({counts.free} free, {counts.paid} paid)</span></div>
        <div className="card kpi"><b>{counts.unpaid}</b><span>Hidden for non-payment</span></div>
        <div className="card kpi"><b>{freeEndingSoon}</b><span>Free access ends within 7 days</span></div>
        <div className="card kpi"><b>₹{monthIncome}</b><span>Marked paid this month</span></div>
        <div className="card kpi"><b>{leadsMonth}</b><span>Calls + WhatsApp taps this month</span></div>
        <div className="card kpi"><b>{managers.length}</b><span>Manager accounts</span></div>
      </div>

      <div className="filters" role="group" aria-label="Show">
        {[["all", "All PGs"], ["due", "Payment due soon"], ["hidden", "Hidden"], ["stale", "Vacancy out of date"]].map(([k, label]) => (
          <Link key={k} href={k === "all" ? "/admin" : `/admin?show=${k}`} className="chip" aria-pressed={show === k} style={{ textDecoration: "none", color: "inherit" }}>{label}</Link>
        ))}
      </div>

      <div className="card scroll">
        <table className="tbl admin-table stackable">
          <thead>
            <tr><th>PG</th><th>Status</th><th>Free access</th><th>Paid</th><th>Vacancy</th><th>Leads (month / all)</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {pgs.map((p) => {
              const s = statusOf(p);
              const m = mById.get(p.manager_id);
              const free = (vac.get(p.id) ?? []).reduce((a, v) => a + v.beds_free, 0);
              const sm = sumStats(stats, p.id, month), sa = sumStats(stats, p.id);
              const freeLeft = daysLeft(p.free_until);
              return (
                <tr key={p.id}>
                  <td data-l="PG">
                    <Link href={`/pg/${p.id}`}><b>{p.name}</b></Link>
                    <div className="tiny muted">{m ? `${m.name} · ${prettyPhone(m.phone)}` : "-"}</div>
                    <div className="tiny muted">PG phone {prettyPhone(p.phone)} · added {shortDate(p.created_at)}</div>
                  </td>
                  <td data-l="Status">{STATUS_LABEL[s]}</td>
                  <td data-l="Free access">
                    {freeLeft > 0 ? <b>{freeLeft} days left</b> : <span className="muted">Ended</span>}
                    <div className="tiny muted">until {shortDate(p.free_until)}</div>
                    <div className="actions" style={{ marginTop: 6 }}>
                      <form action={addFree}>
                        <input type="hidden" name="id" value={p.id} />
                        <select name="days" defaultValue="30" aria-label="Free days to add">
                          <option value="7">+7 days</option><option value="15">+15 days</option>
                          <option value="30">+1 month</option><option value="60">+2 months</option>
                        </select>
                        <Submit className="btn small" pendingText="…">Add free</Submit>
                      </form>
                      {freeLeft > 0 && (
                        <form action={endFree}>
                          <input type="hidden" name="id" value={p.id} />
                          <ConfirmButton message={`End free access for ${p.name} now? It goes off the site unless it's paid.`}>End free</ConfirmButton>
                        </form>
                      )}
                    </div>
                  </td>
                  <td data-l="Paid">
                    {p.paid_until ? <>until {shortDate(p.paid_until)}</> : <span className="muted">Never paid</span>}
                    <div className="actions" style={{ marginTop: 6 }}>
                      <form action={markPaid}>
                        <input type="hidden" name="id" value={p.id} />
                        <select name="months" defaultValue="1" aria-label="Months paid">
                          {[1, 2, 3, 6, 12].map((n) => <option key={n} value={n}>{n} mo · ₹{n * MONTHLY_FEE}</option>)}
                        </select>
                        <ConfirmButton className="btn small primary" message={`Mark ${p.name} as paid?`}>Mark paid</ConfirmButton>
                      </form>
                      {p.paid_until && (
                        <form action={undoPayment}>
                          <input type="hidden" name="id" value={p.id} />
                          <ConfirmButton message="Undo the last payment you marked for this PG?">Undo</ConfirmButton>
                        </form>
                      )}
                    </div>
                  </td>
                  <td data-l="Vacancy">
                    <b>{free}</b> free
                    <div className="tiny muted"><TimeAgo iso={p.vacancy_updated_at} prefix="updated " /></div>
                    {isStale(p.vacancy_updated_at) && <span className="badge warn">Out of date</span>}
                  </td>
                  <td data-l="Leads">
                    {sm.views} views · {sm.calls} calls · {sm.whatsapps} WA
                    <div className="tiny muted">all: {sa.views} · {sa.calls} · {sa.whatsapps}</div>
                  </td>
                  <td data-l="Actions">
                    <div className="actions">
                      <form action={setHidden}>
                        <input type="hidden" name="id" value={p.id} />
                        <input type="hidden" name="hidden" value={p.hidden ? "0" : "1"} />
                        <Submit className="btn small" pendingText="…">{p.hidden ? "Unhide" : "Hide"}</Submit>
                      </form>
                      <form action={adminDeletePg}>
                        <input type="hidden" name="id" value={p.id} />
                        <ConfirmButton message={`Delete ${p.name} and its photos for good?`}>Delete</ConfirmButton>
                      </form>
                    </div>
                  </td>
                </tr>
              );
            })}
            {!pgs.length && <tr><td colSpan={7} className="empty">No PGs here.</td></tr>}
          </tbody>
        </table>
      </div>

      <h2 style={{ fontSize: 20, marginTop: 26 }}>Managers</h2>
      <div className="card scroll">
        <table className="tbl admin-table stackable">
          <thead><tr><th>Name</th><th>Phone</th><th>PGs</th><th>Joined</th><th>Password</th><th>Account</th></tr></thead>
          <tbody>
            {managers.map((m) => (
              <tr key={m.id}>
                <td data-l="Name"><b>{m.name}</b> {m.disabled && <span className="badge bad">Blocked</span>}</td>
                <td data-l="Phone">{prettyPhone(m.phone)}</td>
                <td data-l="PGs">{allPgs.filter((p) => p.manager_id === m.id).length}</td>
                <td data-l="Joined">{shortDate(m.created_at)}</td>
                <td data-l="Password"><ResetPassword managerId={m.id} name={m.name} /></td>
                <td data-l="Account">
                  <form action={setManagerBlocked}>
                    <input type="hidden" name="manager" value={m.id} />
                    <input type="hidden" name="blocked" value={m.disabled ? "0" : "1"} />
                    <ConfirmButton className="btn small" message={m.disabled ? `Unblock ${m.name}? Their PGs come back on the site.` : `Block ${m.name}? They are logged out and their PGs are hidden.`}>
                      {m.disabled ? "Unblock" : "Block"}
                    </ConfirmButton>
                  </form>
                  <form action={adminDeleteManager} style={{ marginTop: 6 }}>
                    <input type="hidden" name="manager" value={m.id} />
                    <ConfirmButton message={(() => {
                      const n = allPgs.filter((p) => p.manager_id === m.id).length;
                      return `Remove ${m.name}'s account for good?\n\n${n ? `Their ${n} PG${n === 1 ? "" : "s"} come off FindPG and are deleted, with photos, enquiry counts and payment records.` : "They have no PGs."} They can't log in again, but can sign up fresh with the same number. This can't be undone.`;
                    })()}>Remove account</ConfirmButton>
                  </form>
                </td>
              </tr>
            ))}
            {!managers.length && <tr><td colSpan={6} className="empty">No managers yet.</td></tr>}
          </tbody>
        </table>
      </div>

      <h2 style={{ fontSize: 20, marginTop: 26 }}>Reviews</h2>
      <p className="small muted" style={{ marginBottom: 8 }}>Reviews go live as soon as they&apos;re posted. Only you can delete one. Newest first.</p>
      <div className="card scroll">
        <table className="tbl admin-table stackable">
          <thead><tr><th>PG</th><th>Stars</th><th>Name</th><th>Review</th><th>Posted</th><th></th></tr></thead>
          <tbody>
            {reviews.map((r) => (
              <tr key={r.id}>
                <td data-l="PG"><Link href={`/pg/${r.pg_id}#reviews`}>{r.pg_name}</Link></td>
                <td data-l="Stars"><Stars value={r.stars} size={14} /></td>
                <td data-l="Name"><b>{r.name}</b></td>
                <td data-l="Review" style={{ maxWidth: 360, whiteSpace: "pre-line" }}>{r.comment}</td>
                <td data-l="Posted"><TimeAgo iso={r.created_at} /></td>
                <td data-l="Action">
                  <form action={adminDeleteReview}>
                    <input type="hidden" name="review" value={r.id} />
                    <ConfirmButton message={`Delete ${r.name}'s ${r.stars}-star review of ${r.pg_name}? This can't be undone.`}>Delete</ConfirmButton>
                  </form>
                </td>
              </tr>
            ))}
            {!reviews.length && <tr><td colSpan={6} className="empty">No reviews yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
