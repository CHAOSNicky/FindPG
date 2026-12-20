import { notFound, permanentRedirect } from "next/navigation";
import ListingsPage from "@/components/ListingsPage";
import { areaPath, mainAreaBySlug } from "@/lib/areas";
import { areaMetadata, livePgsIn } from "@/lib/areaMeta";

export const dynamic = "force-dynamic";

type P = { params: Promise<{ areaSlug: string }> };

export async function generateMetadata({ params }: P) {
  const main = mainAreaBySlug((await params).areaSlug);
  return main ? areaMetadata(main, undefined, await livePgsIn(main.name)) : { title: "Page not found" };
}

/** /pg-in-mahadevapura */
export default async function AreaPage({ params }: P) {
  const slug = (await params).areaSlug;
  const main = mainAreaBySlug(slug);
  if (!main) {
    // /pg-in-sholinganallur is a Chennai area: send it to /chennai/pg-in-sholinganallur.
    const chennai = mainAreaBySlug(slug, "Chennai");
    if (chennai) permanentRedirect(areaPath(chennai.name, undefined, "Chennai"));
    notFound();
  }
  return <ListingsPage main={main.name} />;
}
