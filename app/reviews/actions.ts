"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { clientIp } from "@/lib/auth";
import { isUuid } from "@/lib/format";
import { pgById, statusOf, isLive } from "@/lib/listings";
import {
  REVIEW_LIMITS, PER_DEVICE_PER_DAY, PER_IP_PER_DAY, ipHash, checkFormToken, verifyTurnstile,
} from "@/lib/reviews";
import type { FormState } from "@/lib/state";

const DEVICE_COOKIE = "fp_rv";
const DAY = 86400000;

function clean(v: FormDataEntryValue | null, multiline = false): string {
  let s = typeof v === "string" ? v : "";
  s = s.replace(/[\u0000-\u0008\u000B-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, "");
  s = multiline ? s.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").replace(/[ \t]+/g, " ") : s.replace(/\s+/g, " ");
  return s.trim();
}

export async function postReview(_: FormState, f: FormData): Promise<FormState> {
  const pgId = f.get("pg");
  if (!isUuid(pgId)) return { error: "This PG wasn't found." };

  // Bots fill every box, people don't see this one.
  if (clean(f.get("website"))) return { ok: "Thanks, your review is posted." };

  const name = clean(f.get("name"));
  const comment = clean(f.get("comment"), true);
  const stars = Number(f.get("stars"));
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) return { error: "Pick 1 to 5 stars." };
  if (name.length < REVIEW_LIMITS.name[0] || name.length > REVIEW_LIMITS.name[1]) return { error: "Add your name (2 to 40 letters)." };
  if (comment.length < REVIEW_LIMITS.comment[0]) return { error: "Write a few words about your stay." };
  if (comment.length > REVIEW_LIMITS.comment[1]) return { error: `Keep the review under ${REVIEW_LIMITS.comment[1]} characters.` };
  if (/https?:\/\/|www\.|\.(com|in|net|org|xyz|link)\b/i.test(comment + " " + name)) return { error: "Please leave links out of the review." };

  const ip = await clientIp();
  const token = await checkFormToken(f.get("token"), pgId);
  if (token === "bad") return { error: "This page has expired. Refresh it and try again." };
  if (token === "fast") return { error: "That was very quick. Wait a moment and press Post again." };
  if (!(await verifyTurnstile(f.get("cf-turnstile-response"), ip))) return { error: "Please finish the \"I'm not a robot\" check." };
  if (!env.turnstile() && f.get("human") !== "yes") return { error: "Tick \"I'm not a robot\" first." };

  const pg = await pgById(pgId);
  if (!pg || !isLive(statusOf(pg))) return { error: "This PG isn't taking reviews right now." };

  const jar = await cookies();
  let device = jar.get(DEVICE_COOKIE)?.value;
  if (!isUuid(device)) device = randomUUID();
  const ipH = ipHash(ip);
  const since = new Date(Date.now() - DAY).toISOString();

  const { data: mine } = await db().from("reviews").select("created_at").eq("device_id", device).gte("created_at", since).order("created_at", { ascending: false }).limit(PER_DEVICE_PER_DAY);
  const { data: fromIp } = await db().from("reviews").select("id").eq("ip_hash", ipH).gte("created_at", since).limit(PER_IP_PER_DAY);
  if ((mine?.length ?? 0) >= PER_DEVICE_PER_DAY || (fromIp?.length ?? 0) >= PER_IP_PER_DAY) {
    return { error: "You've already posted a review today. You can post another after 24 hours." };
  }

  const { error } = await db().from("reviews").insert({ pg_id: pg.id, name, stars, comment, device_id: device, ip_hash: ipH });
  if (error) {
    console.error("review insert failed", error);
    return { error: "Your review couldn't be saved just now. Please try again in a minute." };
  }
  jar.set(DEVICE_COOKIE, device, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 365 * 86400 });
  revalidatePath(`/pg/${pg.id}`);
  revalidatePath("/");
  return { ok: "Thanks, your review is posted." };
}
