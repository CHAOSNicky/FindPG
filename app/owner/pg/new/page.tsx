import Link from "next/link";
import { requireManager } from "@/lib/session";
import { blankForm } from "@/lib/pgform";
import PgForm from "@/components/PgForm";
import { hasDetails } from "@/lib/listings";

export const metadata = { title: "Add your PG", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Page() {
  const me = await requireManager();
  return (
    <div className="wrap" style={{ maxWidth: 820 }}>
      <div className="dash-head"><h1 style={{ fontSize: 24 }}>Add your PG</h1><Link href="/owner" className="small">← Dashboard</Link></div>
      <PgForm initial={blankForm(me.phone)} detailsReady={await hasDetails()} />
    </div>
  );
}
