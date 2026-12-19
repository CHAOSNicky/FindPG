"use client";
import { useEffect, useRef, useState } from "react";
import type { Listing } from "@/lib/types";

// Leaflet from the unpkg CDN, pinned with its published integrity hashes, loaded only when the map opens.
const JS = { src: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js", sri: "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" };
const CSS = { href: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css", sri: "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" };

type L = {
  map: (el: HTMLElement, o?: object) => { fitBounds: (b: unknown, o?: object) => void; setView: (c: [number, number], z: number) => void; remove: () => void };
  tileLayer: (u: string, o: object) => { addTo: (m: unknown) => void };
  marker: (c: [number, number]) => { addTo: (m: unknown) => { bindPopup: (h: HTMLElement) => void } };
  latLngBounds: (c: [number, number][]) => unknown;
};

function loadLeaflet(): Promise<L> {
  const w = window as unknown as { L?: L; __leaflet?: Promise<L> };
  if (w.L) return Promise.resolve(w.L);
  if (w.__leaflet) return w.__leaflet;
  w.__leaflet = new Promise<L>((resolve, reject) => {
    const link = document.createElement("link");
    Object.assign(link, { rel: "stylesheet", href: CSS.href, integrity: CSS.sri, crossOrigin: "" });
    document.head.appendChild(link);
    const s = document.createElement("script");
    Object.assign(s, { src: JS.src, integrity: JS.sri, crossOrigin: "", async: true });
    s.onload = () => (w.L ? resolve(w.L) : reject(new Error("no Leaflet")));
    s.onerror = () => reject(new Error("map script failed"));
    document.head.appendChild(s);
  });
  return w.__leaflet;
}

/** Map of PGs with free beds. Only PGs whose owner saved a location appear. */
export default function MapView({ listings }: { listings: Listing[] }) {
  const el = useRef<HTMLDivElement>(null);
  const [err, setErr] = useState("");
  const pts = listings.filter((p) => p.lat != null && p.lng != null);
  const key = pts.map((p) => p.id).join(",");

  useEffect(() => {
    let map: ReturnType<L["map"]> | null = null;
    let gone = false;
    loadLeaflet().then((L) => {
      if (gone || !el.current) return;
      map = L.map(el.current, { scrollWheelZoom: false });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      for (const p of pts) {
        const beds = p.vacancies.reduce((a, v) => a + v.beds_free, 0);
        const box = document.createElement("div");
        const a = document.createElement("a");
        a.href = p.path; a.textContent = p.name; a.style.fontWeight = "700";
        const line = document.createElement("div");
        line.textContent = `${beds} bed${beds === 1 ? "" : "s"} free · ${p.areaLabel}`;
        box.append(a, line);
        L.marker([p.lat as number, p.lng as number]).addTo(map).bindPopup(box);
      }
      if (pts.length > 1) map.fitBounds(L.latLngBounds(pts.map((p) => [p.lat as number, p.lng as number])), { padding: [30, 30] });
      else if (pts.length === 1) map.setView([pts[0].lat as number, pts[0].lng as number], 14);
      else map.setView([12.9716, 77.5946], 11);
    }).catch(() => setErr("The map couldn't load. Check your connection and try again."));
    return () => { gone = true; map?.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return (
    <div className="stack" style={{ marginBottom: 14 }}>
      {err ? <p className="msg err">{err}</p> : <div ref={el} className="pgmap" role="region" aria-label="Map of PGs with free beds" />}
      <p className="tiny muted">{pts.length} of {listings.length} PG{listings.length === 1 ? "" : "s"} here have a map location.</p>
    </div>
  );
}
