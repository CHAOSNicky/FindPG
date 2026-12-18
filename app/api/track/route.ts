import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isUuid } from "@/lib/format";

const KINDS = new Set(["views", "calls", "whatsapps"]);

/** Counts a view, call tap or WhatsApp tap. Sent with navigator.sendBeacon from the PG page. */
export async function POST(req: Request) {
  let body: { pg?: unknown; kind?: unknown } = {};
  try {
    body = JSON.parse(await req.text());
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const { pg, kind } = body;
  if (!isUuid(pg) || typeof kind !== "string" || !KINDS.has(kind)) return new NextResponse(null, { status: 400 });
  // Only count PGs that exist.
  const { data } = await db().from("pgs").select("id").eq("id", pg).maybeSingle();
  if (data) await db().rpc("bump_stat", { p_pg: pg, p_kind: kind });
  return new NextResponse(null, { status: 204 });
}
