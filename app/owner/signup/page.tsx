import { redirect } from "next/navigation";
import { currentManager } from "@/lib/session";
import { SignupForm } from "@/components/OwnerForms";

export const metadata = { title: "List your PG", alternates: { canonical: "/owner/signup" } };
export const dynamic = "force-dynamic";

export default async function Page() {
  if (await currentManager()) redirect("/owner");
  return (
    <div className="narrow card pad stack">
      <h1 style={{ fontSize: 24 }}>List your PG on FindPG</h1>
      <p className="muted small">Listing your PG on FindPG is FREE. No fees, no subscription.</p>
      <SignupForm />
    </div>
  );
}
