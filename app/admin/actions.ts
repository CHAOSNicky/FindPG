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
import { pgById, hasDetails } from "@/lib/listings";
import { cleanDetails } from "@/lib/details";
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

/** Removes a manager's account for good, with all their PGs, photos, enquiry counts and reviews. */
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

export async function waitlistDone(f: FormData) {
  await requireAdmin();
  const id = f.get("entry");
  if (!isUuid(id)) return;
  await db().from("waitlist").update({ notified_at: new Date().toISOString() }).eq("id", id);
  refresh();
}

export async function waitlistDelete(f: FormData) {
  await requireAdmin();
  const id = f.get("entry");
  if (!isUuid(id)) return;
  await db().from("waitlist").delete().eq("id", id);
  refresh();
}

/** Marks a PG as checked by you (you called the owner once): shows "Owner confirmed by FindPG". */
export async function setConfirmed(f: FormData) {
  const pg = await pgFrom(f);
  if (!pg || !(await hasDetails())) return;
  const details = cleanDetails(pg.details);
  if (f.get("on") === "1") details.confirmed_at = new Date().toISOString();
  else delete details.confirmed_at;
  await db().from("pgs").update({ details }).eq("id", pg.id);
  refresh();
}

export async function resolveReport(f: FormData) {
  await requireAdmin();
  const id = f.get("report");
  if (!isUuid(id)) return;
  await db().from("reports").update({ resolved_at: new Date().toISOString() }).eq("id", id);
  refresh();
}
