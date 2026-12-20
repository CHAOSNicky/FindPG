"use server";

import { revalidatePath } from "next/cache";
import { pingIndexNow } from "@/lib/indexnow";
import { db } from "@/lib/db";
import { isUuid } from "@/lib/format";
import { pgForQuickToken } from "@/lib/quick";
import type { FormState } from "@/lib/state";
import { logBeds } from "@/lib/history";

/** Saves free beds from a quick link: one number per room type, or "same as before". */
export async function quickSaveBeds(_: FormState, f: FormData): Promise<FormState> {
  const pg = await pgForQuickToken(f.get("t"));
  if (!pg) return { error: "This link has expired. Log in to FindPG to update your beds." };
  const { data: rooms } = await db().from("vacancies").select("id,beds_free").eq("pg_id", pg.id);
  if (f.get("same") !== "1") {
    for (const r of rooms ?? []) {
      const raw = f.get(`beds_${r.id}`);
      if (raw === null || !isUuid(r.id)) continue;
      const n = Math.max(0, Math.min(200, Math.round(Number(raw))));
      if (Number.isFinite(n) && n !== r.beds_free) await db().from("vacancies").update({ beds_free: n }).eq("id", r.id);
    }
  }
  await db().from("pgs").update({ vacancy_updated_at: new Date().toISOString() }).eq("id", pg.id);
  await logBeds(pg.id, f.get("same") === "1" ? "same" : "quick");
  if (f.get("same") !== "1") pingIndexNow({ pgId: pg.id });
  revalidatePath("/");
  revalidatePath("/owner");
  return { ok: f.get("same") === "1" ? "Thanks. Your free beds are confirmed for today." : "Saved. Your free beds are updated on FindPG." };
}
