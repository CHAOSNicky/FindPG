import { ogImage, OG_SIZE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "FindPG: PGs in Bangalore & Chennai with beds free right now";

export default function Image() {
  return ogImage({ kicker: "Live vacancies · Bangalore & Chennai", title: "Find a PG with a bed free right now", line: "PG owners update their free beds here. See rent, sharing and photos." });
}
