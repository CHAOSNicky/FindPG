import { indexNowKey } from "@/lib/indexnow";

/** The IndexNow key file: search engines fetch it to check that pings really come from this site. */
export function GET() {
  const key = indexNowKey();
  if (!key) return new Response("Not found", { status: 404 });
  return new Response(key, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=86400" } });
}
