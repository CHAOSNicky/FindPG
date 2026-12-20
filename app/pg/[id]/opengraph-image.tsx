import { notFound } from "next/navigation";
import { OG_SIZE, ogImage } from "@/lib/og";
import { liveSlugs, pgById, statusOf, isLive, vacanciesFor, toListing } from "@/lib/listings";
import { isUuid } from "@/lib/format";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "PG on FindPG";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const param = (await params).id;
  const id = isUuid(param) ? param : [...(await liveSlugs())].find(([, s]) => s === param)?.[0];
  const pg = id ? await pgById(id) : null;
  if (!pg || !isLive(statusOf(pg))) notFound();
  const p = toListing(pg, (await vacanciesFor([pg.id])).get(pg.id) ?? []);
  const beds = p.vacancies.reduce((a, v) => a + v.beds_free, 0);
  const open = p.vacancies.filter((v) => v.beds_free > 0);
  const rents = open.map((v) => v.rent);
  const chips = beds > 0
    ? [`${beds} bed${beds === 1 ? "" : "s"} free`, ...(rents.length ? [`From ₹${Math.min(...rents).toLocaleString("en-IN")}`] : []), p.gender]
    : ["Full right now", p.gender];
  return ogImage({
    kicker: `${p.areaLabel}, ${p.city}`,
    title: p.name,
    line: open.length ? open.map((v) => `${v.sharing} sharing`).join(" · ") : "Call or WhatsApp to ask about the next free bed",
    chips,
    photo: p.photos[0],
  });
}
