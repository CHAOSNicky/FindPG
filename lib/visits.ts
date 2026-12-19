import "server-only";
import { createHmac } from "node:crypto";
import { db } from "./db";
import { env } from "./env";
import { istDay, istMonth } from "./format";

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless|lighthouse|monitor|curl|wget|python|axios|node-fetch/i;

function code(period: string, ip: string, ua: string) {
  return createHmac("sha256", env.sessionSecret()).update(`visit:${period}:${ip}:${ua}`).digest("hex").slice(0, 32);
}

/** Records one visitor for today and this month. Returns false for bots. */
export async function recordVisit(ip: string, ua: string): Promise<boolean> {
  if (!ua || BOT.test(ua)) return false;
  const now = new Date();
  const d = `d:${istDay(now)}`, m = `m:${istMonth(now)}`;
  await db().from("site_visits").upsert(
    [{ period: d, visitor: code(d, ip, ua) }, { period: m, visitor: code(m, ip, ua) }],
    { onConflict: "period,visitor", ignoreDuplicates: true },
  );
  return true;
}

export type VisitStats = { ready: boolean; today: number; month: number; days: { day: string; count: number }[] };

/** Unique visitors today, this month and for each of the last 14 days. */
export async function visitStats(): Promise<VisitStats> {
  const now = new Date();
  const days = Array.from({ length: 14 }, (_, i) => istDay(new Date(now.getTime() - i * 86400000)));
  const periods = [...days.map((d) => `d:${d}`), `m:${istMonth(now)}`];
  const { data, error } = await db().from("site_visits").select("period").in("period", periods).limit(100000);
  if (error) return { ready: false, today: 0, month: 0, days: days.map((day) => ({ day, count: 0 })) };
  const counts = new Map<string, number>();
  for (const r of (data ?? []) as { period: string }[]) counts.set(r.period, (counts.get(r.period) ?? 0) + 1);
  return {
    ready: true,
    today: counts.get(`d:${days[0]}`) ?? 0,
    month: counts.get(`m:${istMonth(now)}`) ?? 0,
    days: days.map((day) => ({ day, count: counts.get(`d:${day}`) ?? 0 })),
  };
}
