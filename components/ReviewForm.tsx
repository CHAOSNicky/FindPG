"use client";
import { useActionState, useState } from "react";
import Script from "next/script";
import { postReview } from "@/app/reviews/actions";
import Submit from "./Submit";

const WORDS = ["", "Poor", "Below average", "Okay", "Good", "Excellent"];

export default function ReviewForm({ pgId, token, turnstileSiteKey }: { pgId: string; token: string; turnstileSiteKey?: string }) {
  const [s, act] = useActionState(postReview, undefined);
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [len, setLen] = useState(0);

  if (s?.ok) return <p className="msg ok" role="status">{s.ok}</p>;

  const shown = hover || stars;
  return (
    <form action={act} className="stack review-form">
      <h3 style={{ fontSize: 17 }}>Write a review</h3>
      {s?.error && <p className="msg err" role="alert">{s.error}</p>}
      <input type="hidden" name="pg" value={pgId} />
      <input type="hidden" name="token" value={token} />
      <fieldset className="star-input" onMouseLeave={() => setHover(0)}>
        <legend className="small"><b>Your rating</b></legend>
        <div className="row" style={{ gap: 2 }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className={n <= shown ? "on" : ""} onMouseEnter={() => setHover(n)}>
              <input type="radio" name="stars" value={n} checked={stars === n} onChange={() => setStars(n)} required />
              <span aria-hidden="true">★</span>
              <span className="sr">{n} star{n === 1 ? "" : "s"}</span>
            </label>
          ))}
          <span className="small muted" style={{ marginLeft: 8 }}>{WORDS[shown]}</span>
        </div>
      </fieldset>
      <label className="field">Your name<input type="text" name="name" maxLength={40} minLength={2} autoComplete="given-name" required /></label>
      <label className="field">Your review
        <textarea name="comment" rows={4} maxLength={600} minLength={3} required
          placeholder="Rooms, food, cleanliness, the owner…" onChange={(e) => setLen(e.target.value.length)} />
        <span className="tiny muted" style={{ textAlign: "right" }}>{len}/600</span>
      </label>
      {/* Hidden from people; bots fill it in. */}
      <label className="hp" aria-hidden="true">Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      {turnstileSiteKey ? (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
          <div className="cf-turnstile" data-sitekey={turnstileSiteKey} data-size="flexible" />
        </>
      ) : (
        <label className="check"><input type="checkbox" name="human" value="yes" required /> I&apos;m not a robot</label>
      )}
      <Submit className="btn primary" pendingText="Posting…">Post review</Submit>
      <p className="tiny muted">Your name, stars and review show on this page for everyone. One review a day from each phone or browser.</p>
    </form>
  );
}
