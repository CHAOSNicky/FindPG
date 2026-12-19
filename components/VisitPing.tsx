"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Tells the server about one visit a day from this browser. Admin pages aren't counted. */
export default function VisitPing() {
  const path = usePathname();
  useEffect(() => {
    if (path.startsWith("/admin")) return;
    const today = new Date().toDateString();
    try {
      if (localStorage.getItem("fp-visit") === today) return;
      localStorage.setItem("fp-visit", today);
    } catch { /* private mode: count anyway, the server ignores repeats */ }
    try { navigator.sendBeacon?.("/api/visit") || fetch("/api/visit", { method: "POST", keepalive: true }); } catch { /* ignore */ }
  }, [path]);
  return null;
}
