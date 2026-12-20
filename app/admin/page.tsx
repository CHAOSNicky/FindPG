import Link from "next/link";
import { mainLabel } from "@/lib/areas";
import { requireAdmin } from "@/lib/session";
import { db } from "@/lib/db";
import { pgColumns, type PgRow, vacanciesFor, statusOf, isStale, statsFor, sumStats } from "@/lib/listings";
import { istMonth, prettyPhone, shortDate } from "@/lib/format";
import {
  adminLogout, setHidden, adminDeletePg, setManagerBlocked, adminDeleteManager, adminDeleteReview, waitlistDone, waitlistDelete, setConfirmed, resolveReport,
} from "./actions";
import { ResetPassword } from "@/components/AdminForms";
import TimeAgo from "@/components/TimeAgo";
import Stars from "@/components/Stars";
import { recentReviews } from "@/lib/reviews";
import { visitStats } from "@/lib/visits";
import { waitlist } from "@/lib/waitlist";
import { reportsList } from "@/lib/reportsData";
import { demand } from "@/lib/searchStats";
import { quickLink } from "@/lib/quick";
import { cleanDetails } from "@/lib/details";
import { hasDetails } from "@/lib/listings";
import Submit from "@/components/Submit";
import ConfirmButton from "@/components/ConfirmButton";

export const metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

type ManagerRow = { id: string; name: string; phone: string; disabled: boolean; created_at: string };

const STATUS_LABEL = {
  live: <span className="badge ok">Live</span>,
  hidden: <span className="badge bad">Hidden by you</span>,
};

export default async function Admin({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  await requireAdmin();
  const show = (await searchParams).show ?? "all";
  const [{ data: pgData }, { data: mData }] = await Promise.all([
    db().from("pgs").select(await pgColumns()).order("created_at", { ascending: false }),
    db().from("managers").select("id,name,phone,disabled,created_at").order("created_at", { ascending: false }),
  ]);
  const allPgs = (pgData ?? []) as unknown as PgRow[];
  const managers = (mData ?? []) as ManagerRow[];
  const mById = new Map(managers.map((m) => [m.id, m]));
  const ids = allPgs.map((p) => p.id);
  const [vac, stats, reviews, visits, wait, reports, dem, detailsReady, links] = await Promise.all([
    vacanciesFor(ids), statsFor(ids), recentReviews(), visitStats(), waitlist(), reportsList(), demand(), hasDetails(),
    Promise.all(allPgs.map((p) => quickLink(p))),
  ]);
  const linkOf = new Map(allPgs.map((p, i) => [p.id, links[i]]));
  const openReports = reports.rows.filter((r) => !r.resolved_at).length;
  // Owner sign-up to live listing: accounts with at least one PG.
  const withPg = new Set(allPgs.map((p) => p.manager_id)).size;
  const month = istMonth();

  const counts = { live: 0, hidden: 0 };
  for (const p of allPgs) counts[statusOf(p)]++;
  const leadsMonth = allPgs.reduce((a, p) => { const s = sumStats(stats, p.id, month); return a + s.calls + s.whatsapps; }, 0);
  const staleCount = allPgs.filter((p) => statusOf(p) === "live" && isStale(p.vacancy_updated_at)).length;

  const pgs = allPgs.filter((p) => {
    const s = statusOf(p);
    if (show === "hidden") return s === "hidden";
    if (show === "stale") return isStale(p.vacancy_updated_at);
    return true;
  });

  return (
    <div className="wrap stack">
      <div className="dash-head">
        <h1 style={{ fontSize: 26 }}>FindPG admin</h1>
        <div className="row">
          <form action={adminLogout}><Submit className="btn small" pendingText="…">Log out</Submit></form>
        </div>
      </div>

      <div className="kpis">
        <div className="card kpi"><b>{visits.today}</b><span>Visitors today</span></div>
        <div className="card kpi"><b>{visits.month}</b><span>Visitors this month</span></div>
        <div className="card kpi"><b>{counts.live}</b><span>PGs live</span></div>
        <div className="card kpi"><b>{counts.hidden}</b><span>Hidden by you</span></div>
        <div className="card kpi"><b>{staleCount}</b><span>Vacancy out of date</span></div>
        <div className="card kpi"><b>{leadsMonth}</b><span>Calls + WhatsApp taps this month</span></div>
        <div className="card kpi"><b>{managers.length}</b><span>Manager accounts</span></div>
        <div className="card kpi"><b>{withPg} of {managers.length}</b><span>Accounts with a PG listed</span></div>
        <div className="card kpi"><b>{openReports}</b><span>Open listing reports</span></div>
      </div>

      {!detailsReady && <p className="msg warn">Listing details, reports and search counts start once you run supabase/details.sql in Supabase &gt; SQL Editor.</p>}
      {!visits.ready && <p className="msg warn">Visitor counts start once you run supabase/visitors.sql in Supabase &gt; SQL Editor.</p>}
      {visits.ready && (
        <details className="card pad">
          <summary style={{ cursor: "pointer", fontWeight: 700 }}>Visitors in the last 14 days</summary>
          <table className="tbl" style={{ marginTop: 10 }}>
            <thead><tr><th>Day</th><th>Visitors</th></tr></thead>
            <tbody>
              {visits.days.map((d) => <tr key={d.day}><td>{shortDate(d.day)}</td><td><b>{d.count}</b></td></tr>)}
            </tbody>
          </table>
          <p className="tiny muted" style={{ marginTop: 8 }}>Each browser counts once a day and once a month. Search engine bots and your admin visits aren&apos;t counted.</p>
        </details>
      )}

      <div className="filters" role="group" aria-label="Show">
        {[["all", "All PGs"], ["hidden", "Hidden"], ["stale", "Vacancy out of date"]].map(([k, label]) => (
          <Link key={k} href={k === "all" ? "/admin" : `/admin?show=${k}`} className="chip" aria-pressed={show === k} style={{ textDecoration: "none", color: "inherit" }}>{label}</Link>
        ))}
      </div>

      <div className="card scroll">
        <table className="tbl admin-table stackable">
          <thead>
            <tr><th>PG</th><th>Status</th><th>Vacancy</th><th>Leads (month / all)</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {pgs.map((p) => {
              const s = statusOf(p);
              const m = mById.get(p.manager_id);
              const free = (vac.get(p.id) ?? []).reduce((a, v) => a + v.beds_free, 0);
              const sm = sumStats(stats, p.id, month), sa = sumStats(stats, p.id);
              return (
                <tr key={p.id}>
                  <td data-l="PG">
                    <Link href={`/pg/${p.id}`}><b>{p.name}</b></Link>
                    <div className="tiny muted">{m ? `${m.name} · ${prettyPhone(m.phone)}` : "-"}</div>
                    <div className="tiny muted">PG phone {prettyPhone(p.phone)} · added {shortDate(p.created_at)}</div>
                  </td>
                  <td data-l="Status">{STATUS_LABEL[s]}</td>
                  <td data-l="Vacancy">
                    <b>{free}</b> free
                    <div className="tiny muted"><TimeAgo iso={p.vacancy_updated_at} prefix="updated " /></div>
                    {isStale(p.vacancy_updated_at) && <span className="badge warn">Out of date</span>}
                    {linkOf.get(p.id) && (
                      <div style={{ marginTop: 6 }}>
                        <a className="btn small green" target="_blank" rel="noopener noreferrer"
                          href={`https://wa.me/91${m?.phone ?? p.whatsapp}?text=${encodeURIComponent(`Hi${m ? ` ${m.name.split(" ")[0]}` : ""}, this is FindPG. Does ${p.name} still have ${free} bed${free === 1 ? "" : "s"} free? Update it in one tap, no login needed: ${linkOf.get(p.id)}`)}`}>
                          Nudge on WhatsApp
                        </a>
                      </div>
                    )}
                  </td>
                  <td data-l="Leads">
                    {sm.views} views · {sm.calls} calls · {sm.whatsapps} WA
                    <div className="tiny muted">all: {sa.views} · {sa.calls} · {sa.whatsapps}</div>
                  </td>
                  <td data-l="Actions">
                    <div className="actions">
                      {detailsReady && (
                        <form action={setConfirmed}>
                          <input type="hidden" name="id" value={p.id} />
                          <input type="hidden" name="on" value={cleanDetails(p.details).confirmed_at ? "0" : "1"} />
                          <Submit className="btn small" pendingText="…">{cleanDetails(p.details).confirmed_at ? "Unmark confirmed" : "Mark owner confirmed"}</Submit>
                        </form>
                      )}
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
            {!pgs.length && <tr><td colSpan={5} className="empty">No PGs here.</td></tr>}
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
                      return `Remove ${m.name}'s account for good?\n\n${n ? `Their ${n} PG${n === 1 ? "" : "s"} come off FindPG and are deleted, with photos, enquiry counts and reviews.` : "They have no PGs."} They can't log in again, but can sign up fresh with the same number. This can't be undone.`;
                    })()}>Remove account</ConfirmButton>
                  </form>
                </td>
              </tr>
            ))}
            {!managers.length && <tr><td colSpan={6} className="empty">No managers yet.</td></tr>}
          </tbody>
        </table>
      </div>

      {reports.ready && (
        <>
          <h2 style={{ fontSize: 20, marginTop: 26 }}>Listing reports</h2>
          <div className="card scroll">
            <table className="tbl admin-table stackable">
              <thead><tr><th>PG</th><th>Problem</th><th>Sent</th><th></th></tr></thead>
              <tbody>
                {reports.rows.map((r) => (
                  <tr key={r.id} style={r.resolved_at ? { opacity: 0.55 } : undefined}>
                    <td data-l="PG"><Link href={`/pg/${r.pg_id}`}>{r.pg_name}</Link></td>
                    <td data-l="Problem"><b>{r.reason}</b>{r.note && <div className="small" style={{ whiteSpace: "pre-line" }}>{r.note}</div>}</td>
                    <td data-l="Sent"><TimeAgo iso={r.created_at} /></td>
                    <td data-l="Action">{r.resolved_at ? <span className="badge">Done</span> : (
                      <form action={resolveReport}><input type="hidden" name="report" value={r.id} /><Submit className="btn small" pendingText="…">Mark done</Submit></form>
                    )}</td>
                  </tr>
                ))}
                {!reports.rows.length && <tr><td colSpan={4} className="empty">No reports.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

      {dem.ready && (
        <>
          <h2 style={{ fontSize: 20, marginTop: 26 }}>What people search for (last 30 days)</h2>
          <p className="small muted" style={{ marginBottom: 8 }}>Areas with many searches and no free beds are where to find PG owners next.</p>
          <div className="grid2">
            <div className="card scroll">
              <table className="tbl">
                <thead><tr><th>Area</th><th>Searches</th><th>Found nothing</th></tr></thead>
                <tbody>
                  {dem.areas.map((r) => <tr key={r.key}><td>{r.key}</td><td><b>{r.searches}</b></td><td>{r.empty}</td></tr>)}
                  {!dem.areas.length && <tr><td colSpan={3} className="empty">No area searches yet.</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="card scroll">
              <table className="tbl">
                <thead><tr><th>Typed search</th><th>Searches</th><th>Found nothing</th></tr></thead>
                <tbody>
                  {dem.queries.map((r) => <tr key={r.key}><td>{r.key}</td><td><b>{r.searches}</b></td><td>{r.empty}</td></tr>)}
                  {!dem.queries.length && <tr><td colSpan={3} className="empty">No typed searches yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <h2 style={{ fontSize: 20, marginTop: 26 }}>Waiting for a bed</h2>
      {!wait.ready ? (
        <p className="msg warn">The waitlist isn&apos;t set up yet. Run <b>supabase/waitlist.sql</b> in Supabase &gt; SQL Editor, then reload this page.</p>
      ) : (
        <>
          <p className="small muted" style={{ marginBottom: 8 }}>
            People who asked for a WhatsApp message when a bed opens. Message them yourself, then tap Messaged.
            {wait.byArea.size > 0 && <> Waiting now: {[...wait.byArea].sort((a, b) => b[1] - a[1]).map(([a, k]) => `${mainLabel(a)} ${k}`).join(", ")}.</>}
          </p>
          <div className="card scroll">
            <table className="tbl admin-table stackable">
              <thead><tr><th>Area</th><th>Number</th><th>Asked</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {wait.rows.map((w) => (
                  <tr key={w.id}>
                    <td data-l="Area"><b>{w.place ? `${w.place}, ${mainLabel(w.area)}` : mainLabel(w.area)}</b>
                      {(w.max_rent || w.sharing) && <div className="tiny muted">{[w.sharing && `${w.sharing} sharing`, w.max_rent && `up to ₹${w.max_rent.toLocaleString("en-IN")}`].filter(Boolean).join(", ")}</div>}</td>
                    <td data-l="Number"><a href={`https://wa.me/91${w.phone}`} target="_blank" rel="noopener noreferrer">{prettyPhone(w.phone)}</a></td>
                    <td data-l="Asked"><TimeAgo iso={w.created_at} /></td>
                    <td data-l="Status">{w.notified_at ? <span className="badge">Messaged</span> : <span className="badge ok">Waiting</span>}</td>
                    <td data-l="Action">
                      <div className="row" style={{ gap: 6 }}>
                        {!w.notified_at && <form action={waitlistDone}><input type="hidden" name="entry" value={w.id} /><Submit className="btn small" pendingText="…">Messaged</Submit></form>}
                        <form action={waitlistDelete}><input type="hidden" name="entry" value={w.id} /><ConfirmButton message={`Remove ${prettyPhone(w.phone)} from the waitlist?`}>Remove</ConfirmButton></form>
                      </div>
                    </td>
                  </tr>
                ))}
                {!wait.rows.length && <tr><td colSpan={5} className="empty">Nobody on the waitlist yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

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
