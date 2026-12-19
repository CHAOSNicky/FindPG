"use server";

import { db } from "@/lib/db";
import { clientIp, isRateLimited, recordAttempt } from "@/lib/auth";
import { isUuid } from "@/lib/format";
import { pgById, statusOf, isLive } from "@/lib/listings";
import { checkFormToken, ipHash } from "@/lib/reviews";
import { REPORT_REASONS } from "@/lib/reports";
import type { FormState } from "@/lib/state";

export async function reportListing(_: FormState, f: FormData): Promise<FormState> {
  if (String(f.get("website") ?? "")) return { ok: "Thanks. We'll check this PG." };
  const pgId = f.get("pg");
  if (!isUuid(pgId)) return { error: "This PG wasn't found." };
  const reason = String(f.get("reason") ?? "");
  if (!(REPORT_REASONS as readonly string[]).includes(reason)) return { error: "Pick what's wrong." };
  const note = String(f.get("note") ?? "").replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, 400);
  if (/https?:\/\/|www\./i.test(note)) return { error: "Please leave links out." };
  const t = await checkFormToken(f.get("t"), `report:${pgId}`);
  if (t !== "ok") return { error: t === "fast" ? "That was very quick. Wait a moment and try again." : "This page is old. Refresh it and try again." };
  const pg = await pgById(pgId);
  if (!pg || !isLive(statusOf(pg))) return { error: "This PG wasn't found." };

  const ip = await clientIp();
  const key = `report:${ip}`;
  if (await isRateLimited([{ key, max: 5, minutes: 24 * 60 }])) return { error: "Too many reports from this network today. Try again tomorrow." };
  await recordAttempt([key], false);

  const { error } = await db().from("reports").insert({ pg_id: pgId, reason, note, ip_hash: ipHash(ip) });
  if (error) {
    console.error("report insert failed", error);
    return { error: "Couldn't send that just now. Try again in a minute." };
  }
  return { ok: "Thanks. We'll check this PG and fix or remove the listing if it's wrong." };
}
