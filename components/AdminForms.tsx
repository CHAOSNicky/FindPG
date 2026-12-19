"use client";
import { useActionState } from "react";
import { adminLogin, resetManagerPassword } from "@/app/admin/actions";
import Submit from "./Submit";

export function AdminLoginForm() {
  const [s, act] = useActionState(adminLogin, undefined);
  return (
    <form action={act} className="stack">
      {s?.error && <p className="msg err" role="alert">{s.error}</p>}
      <label className="field">Admin password<input type="password" name="password" autoComplete="current-password" required /></label>
      <Submit className="btn primary block" pendingText="Checking…">Log in</Submit>
    </form>
  );
}

export function ResetPassword({ managerId, name }: { managerId: string; name: string }) {
  const [s, act] = useActionState(resetManagerPassword, undefined);
  return (
    <form action={act} className="stack" style={{ gap: 6 }}>
      <input type="hidden" name="manager" value={managerId} />
      {s?.secret ? (
        <div className="stack" style={{ gap: 6 }}>
          <p className="small">{s.ok}</p>
          <span className="secret">{s.secret}</span>
        </div>
      ) : (
        <>
          {s?.error && <p className="msg err">{s.error}</p>}
          <button
            className="btn small"
            type="submit"
            onClick={(e) => { if (!confirm(`Give ${name} a new password? Their old one stops working.`)) e.preventDefault(); }}
          >Reset password</button>
        </>
      )}
    </form>
  );
}
