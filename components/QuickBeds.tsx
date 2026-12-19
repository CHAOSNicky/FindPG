"use client";
import { useActionState, useState } from "react";
import { quickSaveBeds } from "@/app/beds/actions";
import Submit from "./Submit";

type Room = { id: string; sharing: string; rent: number; beds_free: number };

export default function QuickBeds({ token, rooms }: { token: string; rooms: Room[] }) {
  const [s, act] = useActionState(quickSaveBeds, undefined);
  const [beds, setBeds] = useState(Object.fromEntries(rooms.map((r) => [r.id, r.beds_free])));
  const step = (id: string, d: number) => setBeds((b) => ({ ...b, [id]: Math.max(0, Math.min(200, (b[id] ?? 0) + d)) }));
  return (
    <form action={act} className="stack">
      <input type="hidden" name="t" value={token} />
      {s?.error && <p className="msg err" role="alert">{s.error}</p>}
      {s?.ok && <p className="msg ok" role="status">{s.ok}</p>}
      {rooms.map((r) => (
        <div key={r.id} className="row between card pad" style={{ gap: 10 }}>
          <div><b>{r.sharing} sharing</b><div className="small muted">₹{r.rent.toLocaleString("en-IN")} a month</div></div>
          <div className="row" style={{ gap: 8, alignItems: "center" }}>
            <button type="button" className="btn small" aria-label={`One bed fewer in ${r.sharing} sharing`} onClick={() => step(r.id, -1)}>−</button>
            <input type="hidden" name={`beds_${r.id}`} value={beds[r.id]} />
            <b style={{ minWidth: 64, textAlign: "center" }}>{beds[r.id]} free</b>
            <button type="button" className="btn small" aria-label={`One bed more in ${r.sharing} sharing`} onClick={() => step(r.id, 1)}>+</button>
          </div>
        </div>
      ))}
      <Submit className="btn primary block" pendingText="Saving…">Save free beds</Submit>
      <button type="submit" name="same" value="1" className="btn ghost block">Nothing changed, beds are the same</button>
    </form>
  );
}
