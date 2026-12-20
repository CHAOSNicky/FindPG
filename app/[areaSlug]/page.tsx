import { notFound } from "next/navigation";
import ListingsPage from "@/components/ListingsPage";
import { mainAreaBySlug } from "@/lib/areas";
import { areaMetadata, livePgsIn } from "@/lib/areaMeta";

export const dynamic = "force-dynamic";

type P = { params: Promise<{ areaSlug: string }> };

export async function generateMetadata({ params }: P) {
  const main = mainAreaBySlug((await params).areaSlug);
  return main ? areaMetadata(main, undefined, await livePgsIn(main.name)) : { title: "Page not found" };
}

/** /pg-in-mahadevapura */
export default async function AreaPage({ params }: P) {
  const main = mainAreaBySlug((await params).areaSlug);
  if (!main) notFound();
  return <ListingsPage main={main.name} />;
}
