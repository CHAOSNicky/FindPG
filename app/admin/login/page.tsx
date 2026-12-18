import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/session";
import { AdminLoginForm } from "@/components/AdminForms";

export const metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Page() {
  if (await isAdmin()) redirect("/admin");
  return (
    <div className="narrow card pad stack">
      <h1 style={{ fontSize: 22 }}>FindPG admin</h1>
      <AdminLoginForm />
    </div>
  );
}
