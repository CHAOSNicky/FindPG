import { notFound, permanentRedirect } from "next/navigation";
import ListingsPage from "@/components/ListingsPage";
import { areaPath, mainAreaBySlug, placeBySlug } from "@/lib/areas";
import { areaMetadata, livePgsIn } from "@/lib/areaMeta";

export const dynamic = "force-dynamic";

type P = { params: Promise<{ areaSlug: string; placeSlug: string }> };

async function find(params: P["params"]) {
  const { areaSlug, placeSlug } = await params;
  const main = mainAreaBySlug(areaSlug);
  const place = main && placeBySlug(main, placeSlug);
  return main && place ? { main, place } : null;
}

export async function generateMetadata({ params }: P) {
  const f = await find(params);
  return f ? areaMetadata(f.main, f.place, await livePgsIn(f.main.name, f.place)) : { title: "Page not found" };
}

/** /pg-in-mahadevapura/singayyanapalya */
export default async function PlacePage({ params }: P) {
  const f = await find(params);
  if (!f) {
    const { areaSlug, placeSlug } = await params;
    const main = mainAreaBySlug(areaSlug, "Chennai");
    const place = main && placeBySlug(main, placeSlug);
    if (main && place) permanentRedirect(areaPath(main.name, place, "Chennai"));
    notFound();
  }
  return <ListingsPage main={f.main.name} place={f.place} />;
}
