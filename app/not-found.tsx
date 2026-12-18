import Link from "next/link";
export default function NotFound() {
  return (
    <div className="narrow card pad stack" style={{ textAlign: "center" }}>
      <h1 style={{ fontSize: 24 }}>Page not found</h1>
      <p className="muted">This PG may have been removed or is not listed right now.</p>
      <Link className="btn primary" href="/">See PGs with free beds</Link>
    </div>
  );
}
