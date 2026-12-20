import type { Metadata } from "next";
import ListingsPage from "@/components/ListingsPage";
import { livePgsInCity } from "@/lib/areaMeta";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const title = "PGs in Chennai with beds free right now";
  const description = "Find a PG in Chennai (Sholinganallur, Velachery, Porur, Tambaram, Anna Nagar and more) with beds free right now. Live vacancy updates from PG owners, with photos, rent and sharing type.";
  return {
    title: { absolute: `${title} | FindPG` },
    description,
    alternates: { canonical: "/chennai" },
    // Stays out of Google until the first Chennai PG is listed.
    robots: (await livePgsInCity("Chennai")) > 0 ? undefined : { index: false, follow: true },
    openGraph: { title, description, url: "/chennai" },
  };
}

/** /chennai */
export default function ChennaiHome() {
  return <ListingsPage city="Chennai" />;
}
