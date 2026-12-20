import Link from "next/link";
import { notFound } from "next/navigation";
import Prose from "@/components/Prose";
import Ads from "@/components/Ads";
import { GUIDES, guideBySlug } from "@/lib/guides";

type P = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: P) {
  const g = guideBySlug((await params).slug);
  if (!g) return { title: "Guide not found" };
  return { title: g.title, description: g.description, alternates: { canonical: `/guides/${g.slug}` }, openGraph: { title: g.title, description: g.description, type: "article" } };
}

export default async function GuidePage({ params }: P) {
  const g = guideBySlug((await params).slug);
  if (!g) notFound();
  const others = GUIDES.filter((x) => x.slug !== g.slug);
  return (
    <>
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
