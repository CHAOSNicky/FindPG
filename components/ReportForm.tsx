"use client";
import { useActionState } from "react";
import { reportListing } from "@/app/report/actions";
import { REPORT_REASONS } from "@/lib/reports";
import Submit from "./Submit";

export default function ReportForm({ pgId, token }: { pgId: string; token: string }) {
  const [s, act] = useActionState(reportListing, undefined);
  return (
    <details className="report">
      <summary>Report this listing</summary>
      {s?.ok ? <p className="msg ok" role="status">{s.ok}</p> : (
        <form action={act} className="stack" style={{ marginTop: 10 }}>
          {s?.error && <p className="msg err" role="alert">{s.error}</p>}
          <input type="hidden" name="pg" value={pgId} />
          <input type="hidden" name="t" value={token} />
          <label className="hp" aria-hidden="true">Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
          <label className="field">What&apos;s wrong?
            <select name="reason" required defaultValue="">
              <option value="" disabled>Pick one</option>
              {REPORT_REASONS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          <label className="field">Anything else? <span className="hint">Optional</span>
            <textarea name="note" maxLength={400} rows={3} />
          </label>
          <div><Submit className="btn small" pendingText="Sending…">Send report</Submit></div>
          <p className="tiny muted">Only the FindPG team sees reports.</p>
        </form>
      )}
    </details>
  );
}
