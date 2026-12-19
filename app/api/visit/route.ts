import { NextResponse } from "next/server";
import { clientIp } from "@/lib/auth";
import { recordVisit } from "@/lib/visits";

/** Counts one visitor a day. Sent with navigator.sendBeacon from every public page. */
export async function POST(req: Request) {
  try {
    await recordVisit(await clientIp(), req.headers.get("user-agent") ?? "");
  } catch (e) {
    console.error("visit count failed", e);
  }
  return new NextResponse(null, { status: 204 });
}
