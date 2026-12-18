"use client";
import { useEffect, useState } from "react";
import { timeAgo } from "@/lib/format";

/** "Updated 5 min ago", ticking every 30 seconds. */
export default function TimeAgo({ iso, prefix = "" }: { iso: string; prefix?: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);
  return (
    <time dateTime={iso} suppressHydrationWarning title={new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}>
      {prefix}
      {timeAgo(iso, now ?? undefined)}
    </time>
  );
}
