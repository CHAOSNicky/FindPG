"use client";
import { useActionState } from "react";
import { CONTACT_EMAIL } from "@/lib/site";
import Link from "next/link";
import { login, signup, changePassword } from "@/app/owner/actions";
import type { FormState } from "@/lib/state";
import Submit from "./Submit";

function Msg({ s }: { s: FormState }) {
  if (s?.error) return <p className="msg err" role="alert">{s.error}</p>;
  if (s?.ok) return <p className="msg ok" role="status">{s.ok}</p>;
  return null;
}

export function LoginForm() {
  const [s, act] = useActionState(login, undefined);
  return (
    <form action={act} className="stack">
      <Msg s={s} />
      <label className="field">Mobile number
        <input type="tel" name="phone" inputMode="numeric" autoComplete="tel" placeholder="98765 43210" required />
      </label>
      <label className="field">Password
        <input type="password" name="password" autoComplete="current-password" required />
      </label>
      <Submit className="btn primary block" pendingText="Logging in…">Log in</Submit>
      <p className="small muted">New here? <Link href="/owner/signup">Create an account</Link></p>
      <p className="tiny muted">Forgot your password? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we&apos;ll reset it for you.</p>
    </form>
  );
}

export function SignupForm() {
  const [s, act] = useActionState(signup, undefined);
  return (
    <form action={act} className="stack">
      <Msg s={s} />
      <label className="field">Your name
        <input type="text" name="name" autoComplete="name" required maxLength={80} />
      </label>
      <label className="field">Mobile number <span className="hint">You'll log in with this number.</span>
        <input type="tel" name="phone" inputMode="numeric" autoComplete="tel" placeholder="98765 43210" required />
      </label>
      <label className="field">Password <span className="hint">At least 8 characters, with some letters.</span>
        <input type="password" name="password" autoComplete="new-password" minLength={8} required />
      </label>
      <label className="field">Type the password again
        <input type="password" name="confirm" autoComplete="new-password" minLength={8} required />
      </label>
      <Submit className="btn primary block" pendingText="Creating account…">Create account</Submit>
      <p className="small muted">Already have an account? <Link href="/owner/login">Log in</Link></p>
    </form>
  );
}

export function ChangePasswordForm() {
  const [s, act] = useActionState(changePassword, undefined);
  return (
    <form action={act} className="stack">
      <Msg s={s} />
      <div className="grid2">
        <label className="field">Current password<input type="password" name="current" autoComplete="current-password" required /></label>
        <label className="field">New password<input type="password" name="next" autoComplete="new-password" minLength={8} required /></label>
      </div>
      <div><Submit className="btn" pendingText="Saving…">Change password</Submit></div>
    </form>
  );
}
