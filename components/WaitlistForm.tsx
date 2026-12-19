"use client";
import { useActionState } from "react";
import { joinWaitlist } from "@/app/waitlist/actions";
import { AREA_GROUPS } from "@/lib/areas";
import Submit from "./Submit";

export default function WaitlistForm({ area, place, token }: { area: string; place: string; token: string }) {
  const [s, act] = useActionState(joinWaitlist, undefined);
  if (s?.ok) return <p className="msg ok" role="status">{s.ok}</p>;
  const where = place || area;
  return (
    <form action={act} className="waitlist stack">
      <p><b>{where ? `Get a WhatsApp message when a bed opens in ${where}` : "Get a WhatsApp message when a bed opens"}</b></p>
      {s?.error && <p className="msg err" role="alert">{s.error}</p>}
      <input type="hidden" name="t" value={token} />
      <input type="hidden" name="place" value={place} />
      <label className="hp" aria-hidden="true">Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
        {area ? <input type="hidden" name="area" value={area} /> : (
          <select name="area" aria-label="Area" required defaultValue="">
            <option value="" disabled>Pick an area</option>
            {AREA_GROUPS.map((g) => (
              <optgroup key={g.region} label={`${g.region} Bangalore`}>
                {g.areas.map((m) => <option key={m.name} value={m.name}>{m.name}</option>)}
              </optgroup>
            ))}
          </select>
        )}
        <input type="tel" name="phone" inputMode="numeric" autoComplete="tel" placeholder="Your WhatsApp number" aria-label="Your WhatsApp number" required style={{ flex: "1 1 180px" }} />
        <Submit className="btn primary" pendingText="Saving…">Notify me</Submit>
      </div>
      <p className="tiny muted">We only use your number to tell you about beds in this area. No spam.</p>
    </form>
  );
}
