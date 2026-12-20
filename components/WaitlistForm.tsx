"use client";
import { useActionState } from "react";
import { joinWaitlist } from "@/app/waitlist/actions";
import { DEFAULT_CITY, areaGroups } from "@/lib/areas";
import Submit from "./Submit";
import { SHARING } from "@/lib/constants";
import { inr } from "@/lib/format";

export default function WaitlistForm({ area, place, token, city = DEFAULT_CITY }: { area: string; place: string; token: string; city?: string }) {
  const [s, act] = useActionState(joinWaitlist, undefined);
  if (s?.ok) return <p className="msg ok" role="status">{s.ok}</p>;
  const where = place || area;
  return (
    <form action={act} className="waitlist stack">
      <p><b>{where ? `Get a WhatsApp message when a bed opens in ${where}` : "Get a WhatsApp message when a bed opens"}</b></p>
      {s?.error && <p className="msg err" role="alert">{s.error}</p>}
      <input type="hidden" name="t" value={token} />
      <input type="hidden" name="place" value={place} />
      <input type="hidden" name="city" value={city} />
      <label className="hp" aria-hidden="true">Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
        {area ? <input type="hidden" name="area" value={area} /> : (
          <select name="area" aria-label="Area" required defaultValue="">
            <option value="" disabled>Pick an area</option>
            {areaGroups(city).map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.areas.map((m) => <option key={m.name} value={m.name}>{m.name}</option>)}
              </optgroup>
            ))}
          </select>
        )}
        <select name="max_rent" aria-label="Budget" defaultValue="">
          <option value="">Any budget</option>
          {[6000, 8000, 10000, 12000, 15000, 20000].map((r) => <option key={r} value={r}>Up to {inr(r)}</option>)}
        </select>
        <select name="sharing" aria-label="Sharing" defaultValue="">
          <option value="">Any sharing</option>
          {SHARING.map((x) => <option key={x} value={x}>{x} sharing</option>)}
        </select>
        <input type="tel" name="phone" inputMode="numeric" autoComplete="tel" placeholder="Your WhatsApp number" aria-label="Your WhatsApp number" required style={{ flex: "1 1 180px" }} />
        <Submit className="btn primary" pendingText="Saving…">Notify me</Submit>
      </div>
      <p className="tiny muted">We only use your number to tell you about beds in this area. No spam.</p>
    </form>
  );
}
