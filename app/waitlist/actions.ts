"use server";

import { db } from "@/lib/db";
import { clientIp, isRateLimited, recordAttempt } from "@/lib/auth";
import { normalizePhone } from "@/lib/format";
import { DEFAULT_CITY, findMain, isCity, mainId } from "@/lib/areas";
import { checkFormToken } from "@/lib/reviews";
import type { FormState } from "@/lib/state";
import { SHARING } from "@/lib/constants";

export async function joinWaitlist(_: FormState, f: FormData): Promise<FormState> {
  if (String(f.get("website") ?? "")) return { ok: "Done." }; // honeypot: bots fill it, people don't see it
  const area = String(f.get("area") ?? "");
  const cityIn = f.get("city");
  const city = isCity(cityIn) ? cityIn : DEFAULT_CITY;
  const main = findMain(city, area);
  if (!main) return { error: "Pick the area you want a bed in." };
  const placeIn = String(f.get("place") ?? "");
  const place = main.places.includes(placeIn) ? placeIn : "";
  const phone = normalizePhone(String(f.get("phone") ?? "").slice(0, 20));
  if (!phone) return { error: "Enter a 10-digit Indian mobile number." };
  const t = await checkFormToken(f.get("t"), "waitlist");
  if (t === "bad") return { error: "This page is old. Refresh it and try again." };
  if (t === "fast") return { error: "That was very quick. Wait a moment and try again." };

  const ip = await clientIp();
  const key = `waitlist:${ip}`;
  if (await isRateLimited([{ key, max: 8, minutes: 24 * 60 }])) return { error: "Too many sign-ups from this network today. Try again tomorrow." };
  await recordAttempt([key], false);

  const rent = Math.round(Number(f.get("max_rent") ?? 0));
  const max_rent = Number.isFinite(rent) && rent >= 1000 && rent <= 100000 ? rent : null;
  const sharingIn = String(f.get("sharing") ?? "");
  const sharing = (SHARING as readonly string[]).includes(sharingIn) ? sharingIn : "";
  // Budget and sharing need history.sql; before that, save the request without them.
  let { error } = await db().from("waitlist").upsert({ phone, area: mainId(city, main.name), place, max_rent, sharing }, { onConflict: "phone,area,place" });
  if (error && /max_rent|sharing/.test(error.message ?? "")) {
    ({ error } = await db().from("waitlist").upsert({ phone, area: mainId(city, main.name), place }, { onConflict: "phone,area,place", ignoreDuplicates: true }));
  }
  if (error) {
    console.error("waitlist insert failed", error);
    return { error: "Couldn't save that just now. Try again in a minute." };
  }
  return { ok: `You're on the list for ${place ? `${place}, ` : ""}${main.name}${city === DEFAULT_CITY ? "" : `, ${city}`}. We'll WhatsApp you when a bed opens there.` };
}
