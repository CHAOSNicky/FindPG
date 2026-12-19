import { NextResponse } from "next/server";
import { countSearch } from "@/lib/searchStats";
import { MAIN_AREAS } from "@/lib/areas";

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse/i;

/** Counts what visitors look for, so you know where to find PG owners next. Sent with sendBeacon. */
export async function POST(req: Request) {
  try {
    if (BOT.test(req.headers.get("user-agent") ?? "")) return new NextResponse(null, { status: 204 });
    const b = (await req.json()) as { area?: unknown; place?: unknown; q?: unknown; empty?: unknown };
    const main = MAIN_AREAS.find((m) => m.name === b.area);
    const area = main?.name ?? "";
    const place = main && typeof b.place === "string" && main.places.includes(b.place) ? b.place : "";
    // Typed words only: lower case, letters, digits and spaces, short. Phone-number-like text is dropped.
    let q = typeof b.q === "string" ? b.q.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40) : "";
    if (/\d{5,}/.test(q)) q = "";
    if (area || q) await countSearch(area, place, q, b.empty === true);
  } catch {
    // counting is best-effort
  }
  return new NextResponse(null, { status: 204 });
}
