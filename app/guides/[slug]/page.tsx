import Link from "next/link";
import { notFound } from "next/navigation";
import Prose from "@/components/Prose";
import Ads from "@/components/Ads";
import { GUIDES, guideBySlug } from "@/lib/guides";
import { JsonLd, ORG, abs, breadcrumbLd } from "@/lib/seo";

/** "20 December 2026" as 2026-12-20, for structured data. */
const isoDay = (d: string) => { const t = new Date(`${d} 12:00 UTC`); return Number.isNaN(t.getTime()) ? undefined : t.toISOString().slice(0, 10); };

type P = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: P) {
  const g = guideBySlug((await params).slug);
  if (!g) return { title: "Guide not found" };
  return { title: g.title, description: g.description, alternates: { canonical: `/guides/${g.slug}` }, openGraph: { title: g.title, description: g.description, type: "article", url: `/guides/${g.slug}` } };
}

export default async function GuidePage({ params }: P) {
  const g = guideBySlug((await params).slug);
  if (!g) notFound();
  const others = GUIDES.filter((x) => x.slug !== g.slug);
  const day = isoDay(g.updated);
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: g.title,
        description: g.description,
        url: abs(`/guides/${g.slug}`),
        mainEntityOfPage: abs(`/guides/${g.slug}`),
        ...(day ? { datePublished: day, dateModified: day } : {}),
        author: { "@type": "Organization", name: "FindPG", url: abs("/") },
        publisher: ORG,
        image: abs("/icon-512x512.png"),
        inLanguage: "en-IN",
      },
      breadcrumbLd([{ name: "Home", path: "/" }, { name: "Guides", path: "/guides" }, { name: g.title, path: `/guides/${g.slug}` }]),
    ],
  };
  return (
    <>
    <JsonLd data={ld} />
    <Ads />
    <Prose title={g.title} updated={g.updated}>
      {g.blocks.map((b, i) => (
        <section key={i}>
          {b.h && <h2>{b.h}</h2>}
          {b.p?.map((t, k) => <p key={k}>{t}</p>)}
          {b.list && <ul>{b.list.map((t, k) => <li key={k}>{t}</li>)}</ul>}
        </section>
      ))}
      <div className="row" style={{ gap: 10, marginTop: 22, flexWrap: "wrap" }}>
        {g.audience === "owners"
          ? <Link href="/owner/signup" className="btn primary">List your PG for free</Link>
          : <Link href="/" className="btn primary">See PGs with beds free now</Link>}
        <Link href="/guides" className="btn ghost">All guides</Link>
      </div>
      <h2>More guides</h2>
      <ul>{others.map((o) => <li key={o.slug}><Link href={`/guides/${o.slug}`}>{o.title}</Link></li>)}</ul>
    </Prose>
    </>
  );
}
