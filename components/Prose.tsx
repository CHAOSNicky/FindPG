/** A plain article card for About, Contact, Terms and guides. */
export default function Prose({ title, updated, children }: { title: string; updated?: string; children: React.ReactNode }) {
  return (
    <div className="wrap" style={{ marginTop: 18 }}>
      <article className="card pad legal">
        <h1 style={{ fontSize: "clamp(26px, 6vw, 34px)" }}>{title}</h1>
        {updated && <p className="muted small">Last updated {updated}</p>}
        {children}
      </article>
    </div>
  );
}
