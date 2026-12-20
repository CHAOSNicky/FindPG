import { notFound } from "next/navigation";
import { OG_SIZE } from "@/lib/og";
import { areaOg } from "@/lib/areaOg";
import { mainAreaBySlug, placeBySlug } from "@/lib/areas";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "PGs with beds free right now";

export default async function Image({ params }: { params: Promise<{ areaSlug: string; placeSlug: string }> }) {
  const { areaSlug, placeSlug } = await params;
  const main = mainAreaBySlug(areaSlug, "Chennai");
  const place = main && placeBySlug(main, placeSlug);
  if (!main || !place) notFound();
  return areaOg(main, place);
}
