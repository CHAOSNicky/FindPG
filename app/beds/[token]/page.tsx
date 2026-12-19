import Link from "next/link";
import { pgForQuickToken } from "@/lib/quick";
import { vacanciesFor } from "@/lib/listings";
import QuickBeds from "@/components/QuickBeds";
import TimeAgo from "@/components/TimeAgo";

export const metadata = { title: "Update free beds", robots: { index: false, follow: false }, referrer: "no-referrer" as const };
export const dynamic = "force-dynamic";

/** The owner's one-tap update page, opened from a link sent on WhatsApp. No login needed. */
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const pg = await pgForQuickToken(token);
  if (!pg) {
    return (
      <div className="narrow card pad stack">
        <h1 style={{ fontSize: 22 }}>This link has expired</h1>
        <p className="muted">Log in to update your free beds. Your dashboard has a new link you can save.</p>
        <Link href="/owner/login" className="btn primary">Log in</Link>
      </div>
    );
  }
  const rooms = ((await vacanciesFor([pg.id])).get(pg.id) ?? []).sort((a, b) => a.sort - b.sort);
  return (
    <div className="narrow stack">
      <div>
        <h1 style={{ fontSize: 24 }}>{pg.name}</h1>
        <p className="muted small">How many beds are free today? Last updated <TimeAgo iso={pg.vacancy_updated_at} />.</p>
      </div>
      <QuickBeds token={token} rooms={rooms.map((r) => ({ id: r.id, sharing: r.sharing, rent: r.rent, beds_free: r.beds_free }))} />
      <p className="tiny muted">Anyone with this link can change the free beds for this PG, so keep it to yourself. It stops working after 45 days or when you change your password.</p>
    </div>
  );
}
