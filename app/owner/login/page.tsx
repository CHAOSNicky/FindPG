import { redirect } from "next/navigation";
import { currentManager } from "@/lib/session";
import { LoginForm } from "@/components/OwnerForms";

export const metadata = { title: "PG owner login", robots: { index: false, follow: true } };
export const dynamic = "force-dynamic";

export default async function Page() {
  if (await currentManager()) redirect("/owner");
  return (
    <div className="narrow card pad stack">
      <h1 style={{ fontSize: 24 }}>PG owner login</h1>
      <p className="muted small">Update your free beds, photos and details.</p>
      <p className="small free-line"><b>FREE.</b> No fees, no subscription, no commission. People who want a bed call or WhatsApp you directly.</p>
      <LoginForm />
    </div>
  );
}
