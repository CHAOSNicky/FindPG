"use client";
import { useEffect } from "react";
import { prettyPhone } from "@/lib/format";

export function track(pg: string, kind: "views" | "calls" | "whatsapps") {
  const body = JSON.stringify({ pg, kind });
  try {
    if (navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
    else fetch("/api/track", { method: "POST", body, keepalive: true });
  } catch { /* counting is best-effort */ }
}

/** Counts one view per PG per day per browser. */
export function TrackView({ pg }: { pg: string }) {
  useEffect(() => {
    const k = `fp-view-${pg}`;
    const today = new Date().toDateString();
    try {
      if (localStorage.getItem(k) === today) return;
      localStorage.setItem(k, today);
    } catch { /* private mode */ }
    track(pg, "views");
  }, [pg]);
  return null;
}

export function ContactButtons({ pg, phone, whatsapp, name }: { pg: string; phone: string; whatsapp: string; name: string }) {
  const text = encodeURIComponent(`Hi, I saw ${name} on FindPG. Is a bed still free?`);
  return (
    <div className="row" style={{ gap: 10 }}>
      <a className="btn primary grow" href={`tel:+91${phone}`} onClick={() => track(pg, "calls")}>Call {prettyPhone(phone)}</a>
      <a className="btn green grow" href={`https://wa.me/91${whatsapp}?text=${text}`} target="_blank" rel="noopener noreferrer" onClick={() => track(pg, "whatsapps")}>WhatsApp</a>
    </div>
  );
}
