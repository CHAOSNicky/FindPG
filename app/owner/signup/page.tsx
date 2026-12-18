import { redirect } from "next/navigation";
import { currentManager } from "@/lib/session";
import { SignupForm } from "@/components/OwnerForms";
import { FREE_MONTHS, MONTHLY_FEE } from "@/lib/constants";

export const metadata = { title: "List your PG" };
export const dynamic = "force-dynamic";

export default async function Page() {
  if (await currentManager()) redirect("/owner");
  return (
    <div className="narrow card pad stack">
      <h1 style={{ fontSize: 24 }}>List your PG on FindPG</h1>
      <p className="muted small">Free for the first {FREE_MONTHS} months, then just ₹{MONTHLY_FEE} a month per PG. Stop any time.</p>
      <SignupForm />
    </div>
  );
}
