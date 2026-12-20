import Link from "next/link";
import Prose from "@/components/Prose";
import Ads from "@/components/Ads";
import { GUIDES } from "@/lib/guides";

export const metadata = {
  title: "PG guides for Bangalore",
  description: "Practical guides for finding a PG in Bangalore, checking it before you pay, and for PG owners who want to fill beds faster.",
  alternates: { canonical: "/guides" },
};

export default function Guides() {
  const part = (a: "tenants" | "owners") => GUIDES.filter((g) => g.audience === a);
  return (
    <>
    <Ads />
    <Prose title="PG guides">
      <p>Plain, practical advice for finding a PG in Bangalore, and for running one.</p>
      <h2>Looking for a PG</h2>
      <ul className="guide-list">
        {part("tenants").map((g) => <li key={g.slug}><Link href={`/guides/${g.slug}`}><b>{g.title}</b></Link><br /><span className="muted small">{g.description}</span></li>)}
      </ul>
      <h2>For PG owners</h2>
      <ul className="guide-list">
        {part("owners").map((g) => <li key={g.slug}><Link href={`/guides/${g.slug}`}><b>{g.title}</b></Link><br /><span className="muted small">{g.description}</span></li>)}
      </ul>
    </Prose>
    </>
  );
}
