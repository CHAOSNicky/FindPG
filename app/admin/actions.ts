"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { db, BUCKET } from "@/lib/db";
import {
  checkAdminPassword, clientIp, isRateLimited, recordAttempt, hashPassword, tempPassword,
} from "@/lib/auth";
import { startAdminSession, endAdminSession, requireAdmin } from "@/lib/session";
import { isUuid } from "@/lib/format";
import { readImage } from "@/lib/images";
import { pgById } from "@/lib/listings";
import { MONTHLY_FEE } from "@/lib/constants";
import type { FormState } from "@/lib/state";

const DAY = 86400000;

function refresh() {
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/owner");
}

export async function adminLogin(_: FormState, f: FormData): Promise<FormState> {
  const ip = await clientIp();
  const key = `admin:${ip}`;
  if (await isRateLimited([{ key, max: 5, minutes: 15 }, { key: "admin:all", max: 50, minutes: 60 }]))
    return { error: "Too many wrong tries. Wait 15 minutes and try again." };
  const pw = String(f.get("password") ?? "");
  if (!pw || !checkAdminPassword(pw)) {
    await recordAttempt([key, "admin:all"], false);
    return { error: "Wrong password." };
  }
  await recordAttempt([key], true);
  await startAdminSession();
  redirect("/admin");
}

export async function adminLogout() {
  await endAdminSession();
  redirect("/admin/login");
}

async function pgFrom(f: FormData) {
  await requireAdmin();
  const id = f.get("id");
  return isUuid(id) ? pgById(id) : null;
}

/** Adds one paid month. If the PG is still free or already paid ahead, the month starts after that. */
export async function markPaid(f: FormData) {
  const pg = await pgFrom(f);
  if (!pg) return;
  const months = Math.min(12, Math.max(1, Math.round(Number(f.get("months")) || 1)));
  const now = Date.now();
  const start = Math.max(now, pg.paid_until ? new Date(pg.paid_until).getTime() : 0, new Date(pg.free_until).getTime());
  const end = new Date(start);
  end.setMonth(end.getMonth() + months);
  await db().from("payments").insert({ pg_id: pg.id, amount: MONTHLY_FEE * months, months, prev_paid_until: pg.paid_until });
  await db().from("pgs").update({ paid_until: end.toISOString() }).eq("id", pg.id);
  refresh();
}

/** Undo the latest payment, if it was marked by mistake. */
export async function undoPayment(f: FormData) {
  const pg = await pgFrom(f);
  if (!pg) return;
  const { data: last } = await db()
    .from("payments").select("id,prev_paid_until").eq("pg_id", pg.id)
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (!last) return;
  await db().from("pgs").update({ paid_until: last.prev_paid_until }).eq("id", pg.id);
  await db().from("payments").delete().eq("id", last.id);
  refresh();
}

export async function endFree(f: FormData) {
  const pg = await pgFrom(f);
  if (!pg) return;
  await db().from("pgs").update({ free_until: new Date().toISOString() }).eq("id", pg.id);
  refresh();
}

export async function addFree(f: FormData) {
  const pg = await pgFrom(f);
  if (!pg) return;
  const days = Math.min(365, Math.max(1, Math.round(Number(f.get("days")) || 30)));
  const start = Math.max(Date.now(), new Date(pg.free_until).getTime());
  await db().from("pgs").update({ free_until: new Date(start + days * DAY).toISOString() }).eq("id", pg.id);
  refresh();
}

export async function setHidden(f: FormData) {
  const pg = await pgFrom(f);
  if (!pg) return;
  await db().from("pgs").update({ hidden: f.get("hidden") === "1" }).eq("id", pg.id);
  refresh();
}

export async function adminDeletePg(f: FormData) {
  const pg = await pgFrom(f);
  if (!pg) return;
  if (pg.photos.length) await db().storage.from(BUCKET).remove(pg.photos);
  await db().from("pgs").delete().eq("id", pg.id);
  refresh();
}

/** Gives a manager a new temporary password and signs them out everywhere. */
export async function resetManagerPassword(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const id = f.get("manager");
  if (!isUuid(id)) return { error: "Manager not found." };
  const { data: m } = await db().from("managers").select("id,name,session_version").eq("id", id).maybeSingle();
  if (!m) return { error: "Manager not found." };
  const pw = tempPassword();
  await db().from("managers")
    .update({ password_hash: await hashPassword(pw), session_version: m.session_version + 1 })
    .eq("id", m.id);
  return { ok: `New password for ${m.name}. Share it with them privately; they can change it after logging in.`, secret: pw };
}

export async function setManagerBlocked(f: FormData) {
  await requireAdmin();
  const id = f.get("manager");
  if (!isUuid(id)) return;
  const blocked = f.get("blocked") === "1";
  const { data: m } = await db().from("managers").select("session_version").eq("id", id).maybeSingle();
  if (!m) return;
  await db().from("managers").update({ disabled: blocked, session_version: m.session_version + 1 }).eq("id", id);
  // A blocked manager's PGs come off the site too.
  await db().from("pgs").update({ hidden: blocked }).eq("manager_id", id);
  refresh();
}

/** Removes a manager's account for good, with all their PGs, photos, enquiry counts and payment records. */
export async function adminDeleteManager(f: FormData) {
  await requireAdmin();
  const id = f.get("manager");
  if (!isUuid(id)) return;
  const { data: pgs } = await db().from("pgs").select("photos").eq("manager_id", id);
  const photos = ((pgs ?? []) as { photos: string[] | null }[]).flatMap((p) => p.photos ?? []);
  if (photos.length) await db().storage.from(BUCKET).remove(photos);
  // PGs, rooms, enquiry counts and payments go with the account (on delete cascade).
  // Their login cookie stops working because the account no longer exists.
  await db().from("managers").delete().eq("id", id);
  refresh();
}

export async function adminDeleteReview(f: FormData) {
  await requireAdmin();
  const id = f.get("review");
  if (!isUuid(id)) return;
  const { data } = await db().from("reviews").select("pg_id").eq("id", id).maybeSingle();
  await db().from("reviews").delete().eq("id", id);
  if (data?.pg_id) revalidatePath(`/pg/${data.pg_id}`);
  refresh();
}

export async function uploadQr(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const img = await readImage(f.get("qr"));
  if (!img.ok) return { error: img.error };
  const path = `site/qr-${randomUUID()}.${img.ext}`;
  const up = await db().storage.from(BUCKET).upload(path, img.bytes, { contentType: img.type });
  if (up.error) return { error: "Upload failed. Check that you ran supabase/schema.sql, then try again." };
  const { data: old } = await db().from("settings").select("value").eq("key", "qr_path").maybeSingle();
  await db().from("settings").upsert({ key: "qr_path", value: path });
  if (old?.value) await db().storage.from(BUCKET).remove([old.value]);
  revalidatePath("/admin/settings");
  revalidatePath("/owner");
  return { ok: "Payment QR saved. PG managers now see it on their dashboard." };
}
