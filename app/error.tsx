"use client";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="wrap" style={{ marginTop: 40 }}>
      <div className="card pad stack">
        <h1>This page couldn't load</h1>
        <p className="muted">Please try again in a moment.{error.digest ? ` (Error ${error.digest})` : ""}</p>
        <button className="btn" onClick={() => reset()}>Try again</button>
      </div>
    </section>
  );
}
