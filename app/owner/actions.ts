"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { pagesForPg, pingIndexNow } from "@/lib/indexnow";
import { randomUUID } from "node:crypto";
import { db, BUCKET } from "@/lib/db";
import {
  hashPassword, checkPassword, passwordProblem, clientIp,
  isRateLimited, recordAttempt, clearFailures,
} from "@/lib/auth";
import { startManagerSession, endManagerSession, requireManager, type Manager } from "@/lib/session";
import { normalizePhone, isUuid } from "@/lib/format";
import { AMENITIES, FOOD, GENDERS, MAX_PHOTOS, ROOMMATES, SHARING } from "@/lib/constants";
import { readImage } from "@/lib/images";
import { hasDetails, pgById } from "@/lib/listings";
import type { FormState } from "@/lib/state";
import { isValidArea } from "@/lib/areas";
import { cleanDetails } from "@/lib/details";
import { logBeds } from "@/lib/history";
import { CONTACT_EMAIL } from "@/lib/site";

// A real bcrypt hash of a random throwaway string, used to keep timing equal for unknown numbers.
const DUMMY_HASH = "$2b$12$hG29OGAAKMRH8c1notwGf.Ttd0EQaOd6QwOZ1z4a7n7vjGJbnFlR2";

const str = (f: FormData, k: string, max = 500) => String(f.get(k) ?? "").trim().slice(0, max);

// ---------------- Sign up / log in ----------------

export async function signup(_: FormState, f: FormData): Promise<FormState> {
  const name = str(f, "name", 80);
  const phone = normalizePhone(str(f, "phone", 20));
  const password = String(f.get("password") ?? "");
  const confirm = String(f.get("confirm") ?? "");
  if (name.length < 2) return { error: "Enter your name." };
  if (!phone) return { error: "Enter a 10-digit Indian mobile number." };
  const pwErr = passwordProblem(password);
  if (pwErr) return { error: pwErr };
  // The sign-up form has one password box with Show / Hide; older pages may still send a second box.
  if (f.has("confirm") && password !== confirm) return { error: "The two passwords don't match." };

  const ip = await clientIp();
  if (await isRateLimited([{ key: `signup:${ip}`, max: 10, minutes: 60 }]))
    return { error: "Too many sign-ups from this network. Try again in an hour." };
  await recordAttempt([`signup:${ip}`], false);

  const { data: existing } = await db().from("managers").select("id").eq("phone", phone).maybeSingle();
  if (existing) return { error: "This number already has an account. Log in instead." };

  const { data, error } = await db()
    .from("managers")
    .insert({ name, phone, password_hash: await hashPassword(password) })
    .select("id,session_version")
    .single();
  if (error || !data) return { error: "Couldn't create the account. Try again." };

  await startManagerSession(data);
  redirect("/owner");
}

export async function login(_: FormState, f: FormData): Promise<FormState> {
  const phone = normalizePhone(str(f, "phone", 20));
  const password = String(f.get("password") ?? "");
  if (!phone || !password) return { error: "Enter your mobile number and password." };

  const ip = await clientIp();
  const keys = [`phone:${phone}`, `ip:${ip}`];
  if (await isRateLimited([
    { key: keys[0], max: 5, minutes: 15 },
    { key: keys[1], max: 30, minutes: 15 },
  ])) {
    return { error: "Too many wrong tries. Wait 15 minutes and try again." };
  }

  const { data: m } = await db()
    .from("managers")
    .select("id,password_hash,session_version,disabled")
    .eq("phone", phone)
    .maybeSingle();

  // Always run bcrypt so a wrong number takes as long as a wrong password.
  const ok = await checkPassword(password, m?.password_hash ?? DUMMY_HASH);
  if (!m || !ok) {
    await recordAttempt(keys, false);
    return { error: "Wrong mobile number or password." };
  }
  if (m.disabled) return { error: `This account is blocked. Email ${CONTACT_EMAIL} to sort it out.` };

  await clearFailures(keys[0]);
  await startManagerSession(m);
  redirect("/owner");
}

export async function logout() {
  await endManagerSession();
  redirect("/owner/login");
}

export async function changePassword(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireManager();
  const current = String(f.get("current") ?? "");
  const next = String(f.get("next") ?? "");
  const pwErr = passwordProblem(next);
  if (pwErr) return { error: pwErr };
  const { data } = await db().from("managers").select("password_hash,session_version").eq("id", me.id).single();
  if (!data || !(await checkPassword(current, data.password_hash))) return { error: "Your current password is wrong." };
  const v = data.session_version + 1;
  await db().from("managers").update({ password_hash: await hashPassword(next), session_version: v }).eq("id", me.id);
  await startManagerSession({ id: me.id, session_version: v }); // stay signed in here, sign out elsewhere
  return { ok: "Password changed. Other phones are signed out." };
}

// ---------------- PG details ----------------

async function ownPg(me: Manager, pgId: unknown) {
  if (!isUuid(pgId)) return null;
  const pg = await pgById(pgId);
  return pg && pg.manager_id === me.id ? pg : null;
}

type VacInput = { sharing: string; rent: number; beds_free: number; roommates: string };

function parseVacancies(raw: string): VacInput[] | string {
  let list: unknown;
  try { list = JSON.parse(raw || "[]"); } catch { return "Room details are not valid."; }
  if (!Array.isArray(list)) return "Room details are not valid.";
  if (list.length > 8) return "Add up to 8 room types.";
  const out: VacInput[] = [];
  for (const v of list as Record<string, unknown>[]) {
    const sharing = String(v.sharing);
    const roommates = String(v.roommates);
    const rent = Math.round(Number(v.rent));
    const beds = Math.round(Number(v.beds_free));
    if (!(SHARING as readonly string[]).includes(sharing)) return "Pick a sharing type for each room.";
    if (!(ROOMMATES as readonly string[]).includes(roommates)) return "Pick who the roommates are for each room.";
    if (!Number.isFinite(rent) || rent < 500 || rent > 200000) return `Enter the monthly rent for the ${sharing} room.`;
    if (!Number.isFinite(beds) || beds < 0 || beds > 200) return `Enter beds free for the ${sharing} room (0 if full).`;
    out.push({ sharing, rent, beds_free: beds, roommates });
  }
  return out;
}

export async function savePg(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireManager();
  const id = String(f.get("id") ?? "");
  const existing = id ? await ownPg(me, id) : null;
  if (id && !existing) return { error: "PG not found." };

  const name = str(f, "name", 80);
  const area = str(f, "area", 60);
  const gender = str(f, "gender", 20);
  const phone = normalizePhone(str(f, "phone", 20));
  const whatsapp = normalizePhone(str(f, "whatsapp", 20)) ?? phone;
  const food = str(f, "food", 40);
  const depositRaw = str(f, "deposit", 10);
  const deposit = depositRaw === "" ? null : Math.round(Number(depositRaw));
  const amenities = f.getAll("amenities").map(String).filter((a) => (AMENITIES as readonly string[]).includes(a));
  const latRaw = str(f, "lat", 20), lngRaw = str(f, "lng", 20);
  const lat = latRaw === "" ? null : Number(latRaw);
  const lng = lngRaw === "" ? null : Number(lngRaw);

  if (name.length < 2) return { error: "Enter the PG name." };
  if (!isValidArea(area)) return { error: "Pick the area and the place." };
  if (!(GENDERS as readonly string[]).includes(gender)) return { error: "Pick who the PG is for." };
  if (!phone) return { error: "Enter a 10-digit contact number for the PG." };
  if (!(FOOD as readonly string[]).includes(food)) return { error: "Pick the food option." };
  if (deposit !== null && (!Number.isFinite(deposit) || deposit < 0 || deposit > 1000000)) return { error: "Enter the deposit in rupees, or leave it empty." };
  if ((lat !== null || lng !== null) && !(lat !== null && lng !== null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180))
    return { error: "The saved location is not valid. Tap the location button again." };

  const vac = parseVacancies(String(f.get("vacancies") ?? "[]"));
  if (typeof vac === "string") return { error: vac };
  if (!vac.length) return { error: "Add at least one room type with its rent." };

  const now = new Date().toISOString();
  const row = {
    name, area, gender, phone, whatsapp, food, deposit, amenities, lat, lng,
    address: str(f, "address", 200),
    landmark: str(f, "landmark", 120),
    about: str(f, "about", 1000),
    vacancy_updated_at: now,
    updated_at: now,
    // Meals and house rules, once supabase/details.sql has run. The admin's "owner confirmed" mark is kept.
    ...((await hasDetails()) ? {
      details: cleanDetails({
        meals: f.getAll("meals").map(String), curfew: str(f, "curfew", 40), notice: str(f, "notice", 30),
        lock_in: str(f, "lock_in", 30), visitors: str(f, "visitors", 40),
        confirmed_at: existing ? cleanDetails(existing.details).confirmed_at : undefined,
      }),
    } : {}),
  };

  let pgId = id;
  if (existing) {
    const { error } = await db().from("pgs").update(row).eq("id", id).eq("manager_id", me.id);
    if (error) return { error: "Couldn't save. Try again." };
    await db().from("vacancies").delete().eq("pg_id", id);
  } else {
    const { count } = await db().from("pgs").select("id", { count: "exact", head: true }).eq("manager_id", me.id);
    if ((count ?? 0) >= 20) return { error: "One account can list up to 20 PGs." };
    const { data, error } = await db().from("pgs").insert({ ...row, manager_id: me.id }).select("id").single();
    if (error || !data) return { error: "Couldn't save. Try again." };
    pgId = data.id;
  }
  const { error: vErr } = await db().from("vacancies").insert(vac.map((v, i) => ({ ...v, pg_id: pgId, sort: i })));
  if (vErr) return { error: "Saved the PG, but the rooms didn't save. Try again." };
  await logBeds(pgId, "edit");
  pingIndexNow({ pgId });

  revalidatePath("/");
  revalidatePath("/owner");
  if (!existing) redirect(`/owner/pg/${pgId}?new=1`);
  return { ok: "Saved. Your PG is updated on the site." };
}

export async function deletePg(f: FormData) {
  const me = await requireManager();
  const pg = await ownPg(me, f.get("id"));
  if (!pg) return;
  const gone = await pagesForPg(pg.id).catch(() => [] as string[]);
  if (pg.photos.length) await db().storage.from(BUCKET).remove(pg.photos);
  await db().from("pgs").delete().eq("id", pg.id).eq("manager_id", me.id);
  pingIndexNow({ paths: gone });
  revalidatePath("/");
  redirect("/owner");
}

// ---------------- Live vacancy ----------------

/** One tap: one bed more or fewer for a room type. Also marks the PG's vacancy as just updated. */
export async function changeBeds(f: FormData) {
  const me = await requireManager();
  const vacId = f.get("vacancy");
  const delta = Number(f.get("delta")) === 1 ? 1 : -1;
  if (!isUuid(vacId)) return;
  const { data: v } = await db().from("vacancies").select("id,pg_id,beds_free").eq("id", vacId).maybeSingle();
  if (!v || !(await ownPg(me, v.pg_id))) return;
  const beds = Math.max(0, Math.min(200, v.beds_free + delta));
  await db().from("vacancies").update({ beds_free: beds }).eq("id", v.id);
  await db().from("pgs").update({ vacancy_updated_at: new Date().toISOString() }).eq("id", v.pg_id);
  await logBeds(v.pg_id, "change");
  pingIndexNow({ pgId: v.pg_id });
  revalidatePath("/");
  revalidatePath("/owner");
}

/** "Nothing changed": confirms today's beds so the PG stays fresh and near the top. */
export async function confirmBeds(f: FormData) {
  const me = await requireManager();
  const pg = await ownPg(me, f.get("id"));
  if (!pg) return;
  await db().from("pgs").update({ vacancy_updated_at: new Date().toISOString() }).eq("id", pg.id);
  await logBeds(pg.id, "same");
  revalidatePath("/");
  revalidatePath("/owner");
}

/** Marks every room type full. */
export async function markFull(f: FormData) {
  const me = await requireManager();
  const pg = await ownPg(me, f.get("id"));
  if (!pg) return;
  await db().from("vacancies").update({ beds_free: 0 }).eq("pg_id", pg.id);
  await db().from("pgs").update({ vacancy_updated_at: new Date().toISOString() }).eq("id", pg.id);
  await logBeds(pg.id, "full");
  pingIndexNow({ pgId: pg.id });
  revalidatePath("/");
  revalidatePath("/owner");
}

// ---------------- Photos ----------------

export async function uploadPhoto(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireManager();
  const pg = await ownPg(me, f.get("id"));
  if (!pg) return { error: "PG not found." };
  if (pg.photos.length >= MAX_PHOTOS) return { error: `You can add up to ${MAX_PHOTOS} photos. Remove one first.` };
  const img = await readImage(f.get("photo"));
  if (!img.ok) return { error: img.error };
  const path = `pgs/${pg.id}/${randomUUID()}.${img.ext}`;
  const up = await db().storage.from(BUCKET).upload(path, img.bytes, { contentType: img.type, upsert: false });
  if (up.error) return { error: "Upload failed. Try again." };
  // Re-read so two uploads at once can't go over the limit.
  const fresh = await pgById(pg.id);
  const photos = [...(fresh?.photos ?? []), path];
  if (photos.length > MAX_PHOTOS) {
    await db().storage.from(BUCKET).remove([path]);
    return { error: `You can add up to ${MAX_PHOTOS} photos.` };
  }
  await db().from("pgs").update({ photos, updated_at: new Date().toISOString() }).eq("id", pg.id);
  revalidatePath("/");
  revalidatePath(`/owner/pg/${pg.id}`);
  return { ok: "Photo added." };
}

export async function removePhoto(f: FormData) {
  const me = await requireManager();
  const pg = await ownPg(me, f.get("id"));
  const path = String(f.get("path") ?? "");
  if (!pg || !pg.photos.includes(path)) return;
  await db().from("pgs").update({ photos: pg.photos.filter((p) => p !== path) }).eq("id", pg.id);
  await db().storage.from(BUCKET).remove([path]);
  revalidatePath("/");
  revalidatePath(`/owner/pg/${pg.id}`);
}

export async function makeCover(f: FormData) {
  const me = await requireManager();
  const pg = await ownPg(me, f.get("id"));
  const path = String(f.get("path") ?? "");
  if (!pg || !pg.photos.includes(path)) return;
  await db().from("pgs").update({ photos: [path, ...pg.photos.filter((p) => p !== path)] }).eq("id", pg.id);
  revalidatePath("/");
  revalidatePath(`/owner/pg/${pg.id}`);
}
