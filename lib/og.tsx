import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/** Turns a photo address into a data URL, or null if it can't be fetched quickly. */
async function inline(url: string | undefined): Promise<string | null> {
  if (!url) return null;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(3000) });
    const type = r.headers.get("content-type") ?? "";
    if (!r.ok || !/^image\/(jpeg|png|webp|gif)/.test(type)) return null;
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > 4_000_000) return null;
    return `data:${type};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

/**
 * The picture WhatsApp, Facebook and Google show when a FindPG link is shared:
 * indigo card with the wordmark, a big title, a line under it, and the PG's photo when there is one.
 */
export async function ogImage({ kicker, title, line, chips = [], photo }: { kicker: string; title: string; line: string; chips?: string[]; photo?: string }) {
  const img = await inline(photo);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#3b3af0", color: "#fff", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "56px 60px", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 40, fontWeight: 800 }}>
            <span>Find</span><span style={{ color: "#ffd166" }}>PG</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", fontSize: 26, opacity: 0.95 }}>
              <div style={{ width: 16, height: 16, borderRadius: 8, background: "#34d399", marginRight: 12 }} />
              {kicker}
            </div>
            <div style={{ fontSize: title.length > 40 ? 54 : 66, fontWeight: 800, lineHeight: 1.08, marginTop: 14 }}>{title}</div>
            <div style={{ fontSize: 30, marginTop: 18, opacity: 0.92 }}>{line}</div>
            {chips.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", marginTop: 22 }}>
                {chips.map((c) => (
                  <div key={c} style={{ display: "flex", background: "#ff5a36", borderRadius: 999, padding: "8px 20px", fontSize: 26, fontWeight: 700, marginRight: 12, marginBottom: 8 }}>{c}</div>
                ))}
              </div>
            )}
          </div>
          <div style={{ display: "flex", fontSize: 24, opacity: 0.85 }}>findpg.online · Free · Call or WhatsApp the PG directly</div>
        </div>
        {img && (
          <div style={{ display: "flex", width: 430, height: "100%" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img} alt="" width={430} height={630} style={{ objectFit: "cover", width: 430, height: 630 }} />
          </div>
        )}
      </div>
    ),
    OG_SIZE,
  );
}
