import { notFound } from "next/navigation";
import ListingsPage from "@/components/ListingsPage";
import { mainAreaBySlug } from "@/lib/areas";
import { areaMetadata, areaStats } from "@/lib/areaMeta";

export const dynamic = "force-dynamic";

type P = { params: Promise<{ areaSlug: string }> };

export async function generateMetadata({ params }: P) {
  const main = mainAreaBySlug((await params).areaSlug, "Chennai");
  return main ? areaMetadata(main, undefined, await areaStats(main.name, undefined, "Chennai")) : { title: "Page not found" };
}

/** /chennai/pg-in-sholinganallur */
export default async function AreaPage({ params }: P) {
  const main = mainAreaBySlug((await params).areaSlug, "Chennai");
  if (!main) notFound();
  return <ListingsPage city="Chennai" main={main.name} />;
}
