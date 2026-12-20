import { notFound } from "next/navigation";
import { OG_SIZE } from "@/lib/og";
import { areaOg } from "@/lib/areaOg";
import { mainAreaBySlug } from "@/lib/areas";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "PGs with beds free right now";

export default async function Image({ params }: { params: Promise<{ areaSlug: string }> }) {
  const main = mainAreaBySlug((await params).areaSlug, "Chennai");
  if (!main) notFound();
  return areaOg(main);
}
