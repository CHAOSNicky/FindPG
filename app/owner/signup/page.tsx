import Link from "next/link";
import { mainLabel } from "@/lib/areas";
import { redirect } from "next/navigation";
import { currentManager } from "@/lib/session";
import { SignupForm } from "@/components/OwnerForms";
import { liveListings, statsFor, sumStats } from "@/lib/listings";
import { waitlist } from "@/lib/waitlist";
import { istMonth, inr } from "@/lib/format";
import type { Listing } from "@/lib/types";

export const metadata = {
  title: "List your PG for free",
  description: "List your PG on FindPG for free. No fees, no commission. People looking for a bed call or WhatsApp you directly.",
  alternates: { canonical: "/owner/signup" },
};
export const dynamic = "force-dynamic";

/** Real numbers for the pitch, shown only once they're big enough to help. */
async function proof() {
  try {
    const pgs = await liveListings();
    const stats = await statsFor(pgs.map((p) => p.id));
    const month = istMonth();
    const leads = pgs.reduce((a, p) => { const s = sumStats(stats, p.id, month); return a + s.calls + s.whatsapps; }, 0);
    const wait = await waitlist(0);
    const waiting = [...wait.byArea.values()].reduce((a, b) => a + b, 0);
    const example = [...pgs].sort((a, b) => b.photos.length - a.photos.length)[0];
    return { leads, waiting, top: [...wait.byArea].sort((a, b) => b[1] - a[1])[0], example };
  } catch {
    return { leads: 0, waiting: 0, top: undefined, example: undefined };
  }
}

function Example({ p }: { p: Listing }) {
  const free = p.vacancies.reduce((a, v) => a + v.beds_free, 0);
  const rents = p.vacancies.filter((v) => v.beds_free > 0).map((v) => v.rent);
  return (
    <Link href={p.path} className="card example" style={{ display: "flex", gap: 12, padding: 10, textDecoration: "none", color: "inherit" }}>
      {p.photos[0] && <img src={p.photos[0]} alt="" width={96} height={96} style={{ objectFit: "cover", borderRadius: 10, width: 96, height: 96 }} />}
      <div>
        <b>{p.name}</b>
        <div className="small muted">{p.areaLabel}</div>
        <div className="small" style={{ marginTop: 4 }}><b style={{ color: "var(--ok)" }}>{free} bed{free === 1 ? "" : "s"} free</b>{rents.length > 0 && <> · from {inr(Math.min(...rents))}</>}</div>
        <div className="tiny muted">Call and WhatsApp buttons go straight to the owner</div>
      </div>
    </Link>
  );
}

export default async function Page() {
  if (await currentManager()) redirect("/owner");
  const pr = await proof();
  return (
    <div className="narrow stack">
      <div className="card pad stack">
        <h1 style={{ fontSize: 24 }}>List your PG on FindPG</h1>
        <p className="small free-line"><b>FREE.</b> No fees, no subscription, no commission. People who want a bed call or WhatsApp you directly.</p>
        <SignupForm />
      </div>

      <div className="card pad stack">
        <h2 style={{ fontSize: 18 }}>How enquiries reach you</h2>
        <ol className="small" style={{ paddingLeft: 18, display: "grid", gap: 6 }}>
          <li>People searching your area see your PG with photos, rent and how many beds are free today.</li>
          <li>They tap <b>Call</b> or <b>WhatsApp</b>, and it rings your own number. No middleman, no lead fee.</li>
          <li>When a bed fills or opens, tap − or + on your dashboard, or on the one-tap link we send you.</li>
        </ol>
        {(pr.leads >= 10 || pr.waiting >= 5) && (
          <p className="small">
            {pr.leads >= 10 && <><b>{pr.leads}</b> calls and WhatsApp messages went to PGs on FindPG this month. </>}
            {pr.waiting >= 5 && pr.top && <><b>{pr.waiting}</b> people are waiting for a bed, {pr.top[1]} of them in {mainLabel(pr.top[0])}.</>}
          </p>
        )}
        {pr.example && (
          <>
            <p className="tiny muted">This is how a PG looks on FindPG:</p>
            <Example p={pr.example} />
          </>
        )}
      </div>
    </div>
  );
}
