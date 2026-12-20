import { notFound } from "next/navigation";
import ListingsPage from "@/components/ListingsPage";
import { mainAreaBySlug, placeBySlug } from "@/lib/areas";
import { areaMetadata, areaStats } from "@/lib/areaMeta";

export const dynamic = "force-dynamic";

type P = { params: Promise<{ areaSlug: string; placeSlug: string }> };

async function find(params: P["params"]) {
  const { areaSlug, placeSlug } = await params;
  const main = mainAreaBySlug(areaSlug, "Chennai");
  const place = main && placeBySlug(main, placeSlug);
  return main && place ? { main, place } : null;
}

export async function generateMetadata({ params }: P) {
  const f = await find(params);
  return f ? areaMetadata(f.main, f.place, await areaStats(f.main.name, f.place, "Chennai")) : { title: "Page not found" };
}

/** /chennai/pg-in-sholinganallur/karapakkam */
export default async function PlacePage({ params }: P) {
  const f = await find(params);
  if (!f) notFound();
  return <ListingsPage city="Chennai" main={f.main.name} place={f.place} />;
}
