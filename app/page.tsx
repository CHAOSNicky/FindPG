import type { Metadata } from "next";
import ListingsPage from "@/components/ListingsPage";
import { liveListings } from "@/lib/listings";

export const dynamic = "force-dynamic";

/** Description from what's live right now, so it never claims PGs that aren't there. */
export async function generateMetadata(): Promise<Metadata> {
  let line = "";
  try {
    const pgs = await liveListings();
    const beds = pgs.reduce((a, p) => a + p.vacancies.reduce((b, v) => b + v.beds_free, 0), 0);
    if (pgs.length) line = `${pgs.length} PG${pgs.length === 1 ? "" : "s"} listed with ${beds} bed${beds === 1 ? "" : "s"} free now. `;
  } catch { /* use the plain description */ }
  return {
    alternates: { canonical: "/" },
    description: `Find a PG in Bangalore or Chennai with a bed free right now. ${line}Owners update their free beds themselves, with rent, sharing type, food and photos. Call or WhatsApp the PG directly, free.`,
  };
}

export default function Home() {
  return <ListingsPage />;
}
