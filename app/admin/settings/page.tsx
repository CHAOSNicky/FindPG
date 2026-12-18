import Link from "next/link";
import { requireAdmin } from "@/lib/session";
import { paymentQrUrl } from "@/lib/listings";
import { QrForm } from "@/components/AdminForms";

export const metadata = { title: "Admin settings", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Page() {
  await requireAdmin();
  const qr = await paymentQrUrl();
  return (
    <div className="wrap stack" style={{ maxWidth: 720 }}>
      <div className="dash-head"><h1 style={{ fontSize: 24 }}>Payment QR</h1><Link href="/admin" className="small">← Admin</Link></div>
      <div className="card pad stack">
        <p className="muted small">PG managers see this QR on their dashboard when they pay the monthly fee.</p>
        {qr ? <img className="qr" src={qr} alt="Current payment QR" /> : <p className="msg warn">No QR uploaded yet.</p>}
        <QrForm />
      </div>
    </div>
  );
}
